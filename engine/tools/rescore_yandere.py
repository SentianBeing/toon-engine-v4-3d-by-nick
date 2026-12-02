import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from eppath import epd, ROOT as EP_ROOT
"""Re-score s83 (hook + parts 1-9) with real music (Openverse CC0/CC-BY + 3 ElevenLabs signature cues) and the new
ElevenLabs SFX. Picks were made with tools/listen.py (CLAP mood scores; 'sad' tracks rejected).
  python tools/rescore_yandere.py      -> rewrites episodes/yandere_*/audio.json (backups: audio.json.bak_synth)
"""
import json, os, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); EPS = os.path.join(HERE, '..', '..', 'episodes')
L = {r['file'].rsplit('.', 1)[0]: r for r in json.load(open(os.path.join(HERE, '..', 'assets', 'ov', 'listen.json'), encoding='utf-8'))}
OV = lambda i: ('ov/' + i + '.mp3', i)
LIB = {   # key: (file relative to engine/assets, listen-id)
    'strut': OV('011668c7-77a4-4e47-9a60-bbdbe3118d7c'), 'comedic1': OV('588d581d-3fd5-453d-a0d4-5ce17bfc2a2b'), 'comedic2': OV('d0c5eba8-53af-4637-a9cc-27628b051cc6'),
    'march': OV('722c9370-4d0c-4ecb-8666-85857cd3270a'), 'noexcuses': OV('111dcf36-70bd-41a4-b906-3fcd705d9d31'), 'lantern': OV('19e004e2-c8dd-48e5-9b3c-11a9fb49c0c3'),
    'playful': OV('b6fb4ded-4ba8-4dcc-b12a-d7b7a21ca379'), 'upbeat': OV('730e92d5-eac3-47c0-98dd-6f02890db6bf'), 'pop': OV('3d2e7e62-6c95-4b2b-8e7a-2656ff20d794'),
    'party': OV('3deeb697-7ddb-41a4-ab75-d1bea93a895e'), 'romantic': OV('3e06c852-774b-4d24-bcdc-96560268302a'), 'cute': OV('86fb4f19-4569-4354-9611-01fca7d1cf2b'),
    'romcom': OV('74f7c66a-6a4d-4ac1-9e92-ee73ffc7d4f5'), 'creepy': OV('db45c53d-e8b7-409c-9ff2-b4b49175048d'), 'tense': OV('edd54ef8-12ff-428d-aa76-bb8b5e8e1a94'),
    'tense2': OV('92e803c8-3bd0-4f77-b75a-ed86cf6e1a56'), 'tense3': OV('a3c3886d-6e88-49b4-bf54-f3a0ed5b1743'), 'intense': OV('6f65e2ab-d16c-494e-9e56-86939cf09d0d'),
    'intense2': OV('ac915628-fc57-47f8-9ac3-09fb83d5a44b'), 'calm': OV('b386828e-b628-45f6-b900-6441a49cc977'),
    'yandere': ('music/el/yandere_theme.mp3', 'yandere_theme'), 'shop': ('music/el/thrift_shop.mp3', 'thrift_shop'), 'haze': ('music/el/finale_haze.mp3', 'finale_haze'),
}
KEEP = ('TV jingle', 'ominous low note', 'hold music', 'comic button', 'party', 'Plus tax sting')
START = {'calm': 70.0, 'cute': 5.5, 'romantic': 74.8}   # start past the source's sad-reading sections (tools/listen.py windows)
SWAP = {'ice cream truck': {'file': 'ov/91e223b3-6885-4c07-8891-586b5e3a876a.mp3', 'lowpass': 2200}, 'far-away ice cream': {'file': 'ov/91e223b3-6885-4c07-8891-586b5e3a876a.mp3', 'lowpass': 1800}}
MAP = {   # (episode, note prefix) -> library key
    'hook': {'broken music box': 'yandere', 'dread drone': 'tense', 'sweet-creepy waltz': 'creepy', 'stare drone': 'tense3', 'lullaby theme': 'yandere'},
    'p1': {"Mia's strut": 'strut', 'awkward lab': 'comedic1', 'the fries': 'playful', 'nobody knows': 'playful', 'romantic swell': 'romantic', 'Theo': 'march'},
    'p2': {'party through': 'party', 'party inside': 'party', 'party fades': 'party', 'sad rain piano': 'romantic', 'thrift shop': 'shop', 'shop again': 'shop'},
    'p3': {'lonely piano': 'calm', '2 AM': 'tense', 'the window': 'creepy', 'breakfast': 'comedic2'},
    'p4': {'she walks in': 'strut', 'music-box waltz': 'yandere', 'Brad strut': 'march', 'kiss swell': 'romcom', 'Theo processing': 'march', 'gossip page': 'calm'},
    'p5': {'in love montage': 'pop', 'accounting class': 'comedic1', 'the stare': 'tense', 'lunch': 'playful', 'the standoff': 'intense'},
    'p6': {'sharpie': 'upbeat', 'the corkboard': 'tense3', 'bathroom': 'comedic2', 'the stare': 'tense3', 'gossip + text': 'upbeat'},
    'p7': {'the little things': 'romantic', 'evening on the couch': 'romantic', 'the voice drops': 'intense', 'snap back': 'upbeat', 'the call + the couch': 'tense'},
    'p8': {'lonely piano': 'calm', 'the call': 'tense3', 'the real Mia': 'creepy', "that's our time": 'tense3', 'doorway dread': 'intense2', 'sweet music box': 'creepy'},
    'p9': {'the thrift shop': 'shop', 'Theo, Lambo': 'march', 'Mia in the doorway': 'intense', 'after the blink': 'romantic'},
}
SFX = [   # ONLY the ElevenLabs foley that tools/listen.py heard as clean (no quack / drill / squeak); everything else stays original
    ('sfx/mixkit/199.wav', 'flung', 'sfx/el/door_slam_open.mp3'), ('sfx/mixkit/199.wav', 'open', 'sfx/el/door_creak_open.mp3'), ('sfx/mixkit/199.wav', 'creak', 'sfx/el/door_creak_open.mp3'),
    ('sfx/mixkit/2380.wav', 'box', 'sfx/el/box_slide.mp3'),
]
MEMES = {}

def main():
    used = {}
    for e in ['hook', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9']:
        p = os.path.join(epd(f'yandere_{e}'), 'audio.json'); bak = p + '.bak_synth'
        if not os.path.exists(bak): shutil.copy(p, bak)
        A = json.load(open(bak, encoding='utf-8'))
        for c in A['cues']:
            note = c.get('note', '')
            if c.get('type') == 'music':
                sw = next((v for k, v in SWAP.items() if k in note), None)
                if sw:
                    for k2, v2 in sw.items():
                        if v2 is None: c.pop(k2, None)
                        else: c[k2] = v2
                    c.pop('trim', None); continue
                if any(note.startswith(k) or k in note for k in KEEP): continue
                key = next((v for k, v in MAP[e].items() if note.startswith(k)), None)
                if not key: print('  ! unmapped', e, note); continue
                f, lid = LIB[key]; r = L.get(lid, {'dur': 60, 'best_start': 0}); st = START.get(key, r['best_start'] if r['dur'] > 60 else 0.0)
                c['file'] = f; c['trim'] = [st, None]; c['loop'] = True; c['gain'] = c.get('gain', -9) - 5; c['duck'] = max(c.get('duck', 8), 11); c['fadeIn'] = max(c.get('fadeIn', 0.3), 0.25)
                used.setdefault(key, []).append(f'{e}:{note[:24]}')
            else:
                for old, kw, new in SFX:
                    if c.get('file') == old and (kw is None or kw in note.lower()):
                        c['file'] = new; c.pop('trim', None); c.pop('rate', None); break
        A['cues'] += MEMES.get(e, []); A['sfxGain'] = A.get('sfxGain', 0) - 3
        for c in A['cues']:
            if c.get('file') == 'sfx/mixkit/199.wav' and not c.get('trim'): c['trim'] = [0, 1.4]; c['fadeOut'] = 0.35   # remaining door sounds: short
        json.dump(A, open(p, 'w', encoding='utf-8'), indent=1)
    for k, v in used.items(): print(f'{k:10s} x{len(v)}  ' + ', '.join(v))

if __name__ == '__main__': main()
