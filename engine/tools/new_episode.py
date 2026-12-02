"""Scaffold a new episode folder: episodes/<Concept>/<ep>/ with script.json (Daniel voice only) + audio.json, and 'scripts & plans/'.
usage: python tools/new_episode.py "<Concept folder name>" <ep_id> [script.md]
If a script .md/.txt is given, every paragraph becomes one line (dialogue in "quotes" is detected for subtitles); edit ids/gaps after."""
import json, os, re, sys, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', 'episodes'))
concept, ep = sys.argv[1], sys.argv[2]
d = os.path.join(ROOT, concept, ep); os.makedirs(os.path.join(d, 'audio'), exist_ok=True)
plans = os.path.join(ROOT, concept, 'scripts & plans'); os.makedirs(plans, exist_ok=True)
for sub in ('stills', 'previews', 'finals'): os.makedirs(os.path.join(ROOT, concept, sub), exist_ok=True)
lines = []
if len(sys.argv) > 3:
    shutil.copy(sys.argv[3], plans)
    paras = [p.strip() for p in re.split(r'\n\s*\n', open(sys.argv[3], encoding='utf-8').read()) if p.strip() and not p.strip().startswith(('#', '---'))]
    for i, p in enumerate(paras, 1): lines.append({'id': f'L{i:02d}', 'p': i, 'say': ' '.join(p.split()), 'gap': 0.3})
else:
    lines = [{'id': 'L01', 'p': 1, 'say': 'First narration line.', 'gap': 0.3}, {'id': 'L02', 'p': 2, 'say': '"First spoken line, in quotes."', 'gap': 0.3}]
DANIEL = 'rFhx8PVgXxOyaeAGq9fq'
script = {'title': f'{concept} - {ep}', 'voice_id': DANIEL, 'voice_name': 'Daniel - Warm, Mid baritone', 'model': 'eleven_v4_turbo',
          'settings': {'stability': 0.45, 'similarity_boost': 0.8}, 'context': True, 'lead': 0.6, 'tail': 1.2, 'lines': lines}
for name, obj in (('script.json', script), ('audio.json', {'tail': 1.2, 'voiceGain': 0, 'musicGain': 0, 'sfxGain': 0, 'cues': []})):
    p = os.path.join(d, name)
    if os.path.exists(p): print('kept existing', name); continue
    json.dump(obj, open(p, 'w', encoding='utf-8'), indent=1, ensure_ascii=False); print('wrote', p)
print(f'next: edit script.json, then  python tools/tts_elevenlabs.py {ep}  (dry run)  ->  --go  ->  python tools/make_timing_js.py {ep} {ep}')
