"""timing.json (from tts_elevenlabs.py) -> src/episodes/<module>_timing.js, the import every episode module uses for word timing + lip sync.
usage: python tools/make_timing_js.py <episode> <module>     e.g.  python tools/make_timing_js.py s91_hook s91_hook
Re-run after EVERY voice regeneration, then re-check A/V sync."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); from eppath import epd
ep, mod = sys.argv[1], sys.argv[2]
d = epd(ep); T = json.load(open(os.path.join(d, 'timing.json'), encoding='utf-8'))
rel = os.path.relpath(os.path.join(d, 'timing.json'), os.path.join(HERE, '..', '..')).replace(os.sep, '/')
out = os.path.join(HERE, '..', 'src', 'episodes', mod + '_timing.js')
open(out, 'w', encoding='utf-8').write(f'// generated from {rel}\nexport default {json.dumps(T, ensure_ascii=False)};\n')
print('wrote', os.path.normpath(out), f"({T['duration']:.2f} s, {len(T['lines'])} lines)")
