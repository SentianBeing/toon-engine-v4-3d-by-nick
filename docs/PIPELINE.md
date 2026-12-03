# Pipeline cheat sheet (run from `engine/`)

| Step | Command | Check before moving on |
|---|---|---|
| Setup check | `node tools/doctor.mjs` | Every line OK; `WebGL GPU:` names your graphics card |
| New episode | `python tools/new_episode.py "<Concept>" <ep> <script.md> [--section N] [--prefix H]` (`--section` = the Nth `---` part of the script) | `script.json`: one paragraph per line, dialogue in "quotes" |
| Voice cost | `python tools/tts_elevenlabs.py <ep>` | Credits are enough; only Daniel is used (it warns otherwise) |
| Voice | `python tools/tts_elevenlabs.py <ep> --go` | Listen to `audio/narration.wav`. Lines are cached per paragraph, so an edit only re-generates the changed paragraphs |
| Timing module | `python tools/make_timing_js.py <ep> <module>` | Re-run after **every** voice change |
| Episode module | write `src/episodes/<module>.js` (copy `s91_hook.js`) | Exports `default`, `TOTAL` and `SHOT_LIST` |
| Pose check | `node tools/snap.mjs src/tests/check_episode.js out/check.png 640 360 '{"ep":"<module>","step":4}'` | No IN_BODY / FLOATING / CAM_IN flags |
| Stills | `node tools/snap.mjs src/tests/ep_at.js ../episodes/<C>/stills/<EP>_v1.png 1280 720 '{"ep":"<module>","at":[["shot",0.5]]}'` | Heads in frame, hands on things, faces right. Show the user |
| Audio cues | edit `episodes/<C>/<ep>/audio.json` (cue times can be `"H07"`, `"H07.end"`, `"H07@0.5+0.1"`) | Music about −22 dB |
| Mix | `python tools/mix_audio.py <ep>` | Peak ≤ −1 dB. Missing Mixkit sounds download automatically |
| 360p review | `node tools/render_scene.mjs src/episodes/<module>.js out/<ep>_360p.mp4 --w 640 --h 360 --sec <TOTAL> --fps 24 --look ref` | Mux with `ffmpeg -i v.mp4 -i mix.wav -c:v copy -c:a aac -b:a 192k -shortest` |
| A/V sync | look at the start, the middle and the end | Captions and mouths match the voice within 1 frame |
| 1080p final | same render with `--w 1920 --h 1080` | Only after the user approves the 360p cut |

Useful extras:
- `python tools/sfx_mixkit.py search "zipper" "door slam"`, then `... get <id>` to fetch sound effects.
- `python tools/el_info.py`: credits and models. It never prints the key.
- `render_scene.mjs --from A --to B` saves only frames A..B (re-render patches). It still steps every earlier frame, because hair and blink continuity depend on them.
- Fonts in the Python sheet tools assume Windows (`C:/Windows/Fonts/arial*.ttf`).
