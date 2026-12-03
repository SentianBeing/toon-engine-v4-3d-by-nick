"""Scaffold a new episode folder: episodes/<Concept>/<ep>/ with script.json (Daniel voice only) + audio.json, and 'scripts & plans/'.
usage: python tools/new_episode.py "<Concept folder name>" <ep_id> [script.md] [--section N] [--prefix H]
If a script .md/.txt is given, every paragraph becomes one line; edit ids/gaps after.
  --section N   take only the Nth '---'-separated section of the script (0 = the hook, 1 = the next part, ...),
                so one script file can feed every part (hands2_hook = --section 0, hands2_p1 = --section 1, ...)
  --prefix H    line-id prefix (default L): H01, H02 ... for a hook, P01 ... for a part"""
import json, os, re, sys, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', 'episodes'))
argv = sys.argv[1:]
def flag(name, default=None):
    if name in argv: i = argv.index(name); v = argv[i + 1]; del argv[i:i + 2]; return v
    return default
section, prefix = flag('--section'), flag('--prefix', 'L')
concept, ep = argv[0], argv[1]
d = os.path.join(ROOT, concept, ep); os.makedirs(os.path.join(d, 'audio'), exist_ok=True)
plans = os.path.join(ROOT, concept, 'scripts & plans'); os.makedirs(plans, exist_ok=True)
for sub in ('stills', 'previews', 'finals'): os.makedirs(os.path.join(ROOT, concept, sub), exist_ok=True)
lines = []
if len(argv) > 2:
    src = argv[2]
    if os.path.abspath(os.path.dirname(src)) != os.path.abspath(plans): shutil.copy(src, plans)   # already in 'scripts & plans' -> no copy
    text = open(src, encoding='utf-8').read().replace('\r\n', '\n')
    if section is not None:
        parts = re.split(r'\n\s*---+\s*\n', '\n' + text + '\n')
        n = int(section)
        if not 0 <= n < len(parts): sys.exit(f'--section {n}: the script has sections 0..{len(parts) - 1}')
        text = parts[n]
    paras = [p.strip() for p in re.split(r'\n\s*\n', text) if p.strip() and not p.strip().startswith(('#', '---', '>'))]
    for i, p in enumerate(paras, 1): lines.append({'id': f'{prefix}{i:02d}', 'p': i, 'say': ' '.join(p.split()), 'gap': 0.3})
    print(f'{len(lines)} lines' + (f' from section {section}' if section is not None else '') + f': "{lines[0]["say"][:50]}" ... "{lines[-1]["say"][-50:]}"' if lines else 'no lines found')
else:
    lines = [{'id': f'{prefix}01', 'p': 1, 'say': 'First narration line.', 'gap': 0.3}, {'id': f'{prefix}02', 'p': 2, 'say': '"First spoken line, in quotes."', 'gap': 0.3}]
DANIEL = 'rFhx8PVgXxOyaeAGq9fq'
script = {'title': f'{concept} - {ep}', 'voice_id': DANIEL, 'voice_name': 'Daniel - Warm, Mid baritone', 'model': 'eleven_v4_turbo',
          'settings': {'stability': 0.45, 'similarity_boost': 0.8}, 'context': True, 'lead': 0.6, 'tail': 1.2, 'lines': lines}
for name, obj in (('script.json', script), ('audio.json', {'tail': 1.2, 'voiceGain': 0, 'musicGain': 0, 'sfxGain': 0, 'cues': []})):
    p = os.path.join(d, name)
    if os.path.exists(p): print('kept existing', name); continue
    json.dump(obj, open(p, 'w', encoding='utf-8'), indent=1, ensure_ascii=False); print('wrote', p)
print(f'next: edit script.json, then  python tools/tts_elevenlabs.py {ep}  (dry run)  ->  --go  ->  python tools/make_timing_js.py {ep} {ep}')
