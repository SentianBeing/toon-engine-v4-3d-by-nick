# Setup (Windows, about 15 minutes)

## 1. Install
- **Node.js 18+** (22 LTS recommended): https://nodejs.org
- **Python 3.10+**, with "Add to PATH" ticked during install
- **ffmpeg**: `winget install Gyan.FFmpeg`, then open a new terminal
- **Google Chrome** (Edge also works). Rendering uses headless Chrome on your GPU, so update your graphics driver.
- **Claude Code** (recommended): it reads `CLAUDE.md` and directs episodes in the house style.

## 2. Get the code
```
git clone https://github.com/SentianBeing/toon-engine-v4-3d-by-karthik.git
cd toon-engine-v4-3d-by-karthik/engine
npm install
pip install -r requirements.txt
```

## 3. Your ElevenLabs key (your own account)
The repo contains **no API keys**. Use your own:
1. On elevenlabs.io, go to Profile, then API Keys, and create a key. Text-to-speech, voices and user access are enough.
2. Save it as a single line in `engine/elevenlabs_key.txt`. Git ignores this file, so it never gets pushed.
   (Or set the environment variable `ELEVENLABS_API_KEY` instead.)
3. Add the house narrator voice to your account:
   ```
   python tools/el_add_daniel.py
   ```
   It adds **Daniel - Warm, Mid baritone** (`rFhx8PVgXxOyaeAGq9fq`) to your library and prints your credits.

**Voice rule: Daniel only.** Daniel reads the narration *and* every character line. The model is `eleven_v4_turbo`, which costs about 0.5 credits per character. A 70-second hook costs about 200 credits.

## 4. Check everything
```
node tools/doctor.mjs
```
Every line should say OK, and `WebGL GPU:` should name your graphics card. If it says SwiftShader, WebGL is running on the CPU: update your driver, or use `TOON_CHROME` to point at a different Chrome.

## 5. Try it
- Interactive viewer: run `node server.js`, then open http://localhost:5173
- Render the example hook at 360p, about 73 s long. It takes a few minutes on an RTX-class GPU.
  ```
  node tools/render_scene.mjs src/episodes/s91_hook.js out/s91_hook_360p.mp4 --w 640 --h 360 --sec 73.12 --fps 24 --look ref
  python tools/mix_audio.py s91_hook
  ffmpeg -i out/s91_hook_360p.mp4 -i "../episodes/Stuck in an Elevator (s91)/s91_hook/audio/mix.wav" -c:v copy -c:a aac -b:a 192k -shortest out/s91_hook_360p_audio.mp4
  ```
  The first mix downloads the few Mixkit sound effects it needs.

## Optional
- `TOON_CHROME="C:/path/to/chrome.exe"`: use a specific Chrome or Edge.
- Review emails (`tools/notify.py`): set `RESEND_API_KEY` and `NOTIFY_TO`, or put them in `engine/resend_key.txt` and `engine/notify_to.txt` (both git-ignored). If neither is set, it skips quietly.
