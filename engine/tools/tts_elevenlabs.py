"""Narration builder (ElevenLabs). Replaces tts_kokoro.py.
usage:  python tools/tts_elevenlabs.py <episode_dir>          -> dry run: shows cost estimate + remaining credits
        python tools/tts_elevenlabs.py <episode_dir> --go     -> generates (cached per paragraph; never re-bills cached text)
script.json:
  { "voice_id", "model", "settings": {...}, "lead": 0.5,
    "lines": [ { "id": "L01", "p": 1, "say": "...", "sub": "optional subtitle text", "gap": 0.4 } ] }
  Lines sharing "p" are spoken in ONE request (natural flow); "gap" after the last line of a paragraph = silence added.
  Audio tags like [chuckles] are performed by eleven_v4_turbo and stripped from subtitles.
writes: audio/narration.wav, timing.json (lines with start/end, word-timed subtitle chunks, quote spans, 24fps envelope)
"""
import base64, hashlib, json, os, re, subprocess, sys, urllib.request, urllib.error
import numpy as np, soundfile as sf

EP = os.path.abspath(sys.argv[1]);
if not os.path.isdir(EP):   # episodes now live in episodes/<Concept>/<ep>/: accept a bare name or an old flat path
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from eppath import epd; EP = epd(os.path.basename(EP.rstrip('/').rstrip(chr(92))))
GO ='--go' in sys.argv
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from elkey import el_key; KEY = el_key()   # env ELEVENLABS_API_KEY or a git-ignored key file
S = json.load(open(os.path.join(EP, 'script.json'), encoding='utf-8'))
DANIEL = 'rFhx8PVgXxOyaeAGq9fq'   # 2026-12-02: default narrator = 'Daniel - Warm, Mid baritone' (was Mark UgBBYS2sOqTuMpoF3BR0)
VOICE, MODEL = S.get('voice_id') or DANIEL, S.get('model', 'eleven_v4_turbo')
SET = S.get('settings', {'stability': 0.45, 'similarity_boost': 0.8})
FPS, SR = 24, 44100
CACHE = os.path.join(EP, 'audio', 'el'); os.makedirs(CACHE, exist_ok=True)
TAG = re.compile(r'\[[^\]]*\]\s*')

def api(path, body=None):
    r = urllib.request.Request('https://api.elevenlabs.io' + path, data=json.dumps(body).encode() if body else None,
                               headers={'xi-api-key': KEY, 'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=300))

# ---- group lines into paragraphs
paras = []
for ln in S['lines']:
    if not paras or paras[-1]['p'] != ln.get('p', ln['id']): paras.append({'p': ln.get('p', ln['id']), 'lines': []})
    paras[-1]['lines'].append(ln)
for P in paras:
    text, spans = '', []
    for ln in P['lines']:
        if text: text += ' '
        a = len(text); text += ln['say']; spans.append((a, len(text)))
    P['text'], P['spans'] = text, spans
    P['voice'] = S.get('voices', {}).get(P['lines'][0].get('voice', ''), VOICE)   # per-paragraph speaker: line 'voice' key -> script 'voices' map (default = narrator)
    P['set'] = dict(SET, **S.get('voice_settings', {}).get(P['lines'][0].get('voice', ''), {}))
    for a_, b_, sp in S.get('el_speed', []):   # ElevenLabs-native speed per section (no offline stretching)
        if a_ <= P['lines'][0]['id'] <= b_: P['set']['speed'] = sp
    P['hash'] = hashlib.md5(f"{text}|{P['voice']}|{MODEL}|{json.dumps(P['set'], sort_keys=True)}".encode()).hexdigest()[:10]
    P['file'] = os.path.join(CACHE, f"P{P['p']}_{P['hash']}")
    if not os.path.exists(P['file'] + '.json'):   # same text+settings cached under another paragraph number -> reuse
        hit = [n for n in os.listdir(CACHE) if n.endswith('_' + P['hash'] + '.json')]
        if hit: P['file'] = os.path.join(CACHE, hit[0][:-5])

if any(P['voice'] != DANIEL for P in paras): print('WARNING: some lines use a voice other than Daniel (house rule: Daniel only):', sorted({P['voice'] for P in paras if P['voice'] != DANIEL}))
todo = [P for P in paras if not os.path.exists(P['file'] + '.json')]
chars = sum(len(P['text']) for P in todo)
if todo:   # only talk to the API when something actually needs generating
    rate = {m['model_id']: m.get('model_rates', {}).get('character_cost_multiplier', 1) for m in api('/v1/models')}.get(MODEL, 1)
    sub = api('/v1/user/subscription'); left = sub['character_limit'] - sub['character_count']
    print(f"paragraphs {len(paras)} | to generate {len(todo)} ({chars} chars x {rate} = ~{int(chars * rate)} credits) | credits left {left}")
    if not GO: print('dry run (add --go to generate)'); sys.exit(0)
    if chars * rate > left: sys.exit('NOT ENOUGH CREDITS')
else: print(f"paragraphs {len(paras)} | all cached, no API calls")
# pacing (all offline, on the cached audio):
#   max_pause: any silence between spoken characters longer than this is shortened to it (cut from the middle)
#   gap_scale / gap_scale_long: multiply paragraph-end gaps (<0.8 s / >=0.8 s)
#   tempo: pitch-preserving speed-up (rubberband), every timestamp scales with it
MAXP = S.get('max_pause'); GS, GSL = S.get('gap_scale', 1.0), S.get('gap_scale_long', S.get('gap_scale', 1.0))
#   sections: [[first_id, last_id, tempo, gap_scale], ...] -> per-paragraph pitch-preserving speed (fun parts faster,
#   emotional parts natural). Each paragraph is padded with silence before stretching so its edges stay clean.
SECT = S.get('sections', [])
def sect_for(lid):
    for a_, b_, tp, gs in SECT:
        if a_ <= lid <= b_: return tp, gs
    return 1.0, None
def stretch(x, tp):
    pad = np.zeros(int(0.3 * SR), np.float32); tin, tout = os.path.join(CACHE, '_p_in.wav'), os.path.join(CACHE, '_p_out.wav')
    sf.write(tin, np.concatenate([pad, x, pad]), SR)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tin, '-af', f'rubberband=tempo={tp}:formant=preserved:pitchq=quality', '-ar', str(SR), tout], check=True)
    y, _ = sf.read(tout, dtype='float32'); k = int(0.3 / tp * SR); n = int(round(len(x) / tp))
    return y[k:k + n]

CTX = S.get('context', False)   # pass neighbouring paragraphs as previous_text/next_text (prosody continuity, not billed)
for P in todo:
    body = {'text': P['text'], 'model_id': MODEL, 'voice_settings': P['set'], 'seed': 4242}
    k = paras.index(P)
    if CTX:
        if k > 0: body['previous_text'] = TAG.sub('', paras[k - 1]['text'])
        if k + 1 < len(paras): body['next_text'] = TAG.sub('', paras[k + 1]['text'])
    try: d = api(f'/v1/text-to-speech/{P["voice"]}/with-timestamps?output_format=mp3_44100_128', body)
    except urllib.error.HTTPError as e:
        msg = e.read()[:400]
        if CTX and e.code in (400, 422):
            print('context not accepted, retrying plain:', msg[:160]); body.pop('previous_text', None); body.pop('next_text', None)
            try: d = api(f'/v1/text-to-speech/{P["voice"]}/with-timestamps?output_format=mp3_44100_128', body)
            except urllib.error.HTTPError as e2: sys.exit(f"HTTP {e2.code}: {e2.read()[:400]}")
        else: sys.exit(f"HTTP {e.code}: {msg}")
    open(P['file'] + '.mp3', 'wb').write(base64.b64decode(d['audio_base64']))
    json.dump(d['alignment'], open(P['file'] + '.json', 'w'))
    print('generated', P['p'], len(P['text']), 'chars')

# ---- assemble
def load(P):
    wav = P['file'] + '.wav'
    if not os.path.exists(wav): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', P['file'] + '.mp3', '-ac', '1', '-ar', str(SR), wav], check=True)
    x, _ = sf.read(wav, dtype='float32'); return x

def chunk_words(words):
    out, cur = [], []
    for w in words:
        cur.append(w); end = re.search(r'[.,!?;:…"]$', w['w'])
        if len(cur) >= 4 or (end and len(cur) >= 2) or (end and re.search(r'[.!?…]"?$', w['w'])): out.append(cur); cur = []
    if cur:
        if out and len(cur) == 1: out[-1] += cur
        else: out.append(cur)
    return out

lead = S.get('lead', 0.5)
audio, t, lines = [np.zeros(int(SR * lead), np.float32)], lead, []
for P in paras:
    x = load(P); al = json.load(open(P['file'] + '.json'))
    ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    txt = ''.join(ch)
    # trim leading silence before the first spoken character
    t0 = max(0.0, st[0] - 0.02); x = x[int(t0 * SR):]
    st, en = [v - t0 for v in st], [v - t0 for v in en]; t0 = 0.0
    if MAXP:
        nz = [k for k in range(len(txt)) if txt[k].strip()]
        cuts = []
        for k0, k1 in zip(nz, nz[1:]):
            gap = st[k1] - en[k0]
            if gap > MAXP: cuts.append((en[k0] + MAXP / 2, st[k1] - MAXP / 2))
        if cuts:
            xf = int(0.008 * SR); parts, pos = [], 0
            for c0, c1 in cuts:
                i0, i1 = int(c0 * SR), int(c1 * SR)
                if i0 <= pos or i1 >= len(x): continue
                a = x[pos:i0].copy(); b = x[i1:i1 + xf].copy()
                n = min(xf, len(a), len(b))
                if n: a[-n:] = a[-n:] * np.linspace(1, 0, n) + b[:n] * np.linspace(0, 1, n)
                parts.append(a); pos = i1 + n
            parts.append(x[pos:]); x = np.concatenate(parts)
            def warp(v):
                return v - sum(min(max(v - c0, 0.0), c1 - c0) for c0, c1 in cuts)
            st, en = [warp(v) for v in st], [warp(v) for v in en]
    PT, PGS = sect_for(P['lines'][0]['id'])
    if abs(PT - 1) > 1e-3:
        x = stretch(x, PT); st, en = [v / PT for v in st], [v / PT for v in en]
    for ln, (a, b) in zip(P['lines'], P['spans']):
        seg = txt[a:b]
        # spoken char indices (skip tags)
        mask = [True] * len(seg)
        for m in TAG.finditer(seg):
            for k in range(m.start(), m.end()): mask[k] = False
        idx = [a + k for k in range(len(seg)) if mask[k] and seg[k].strip()]
        s_line, e_line = st[idx[0]] - t0, en[idx[-1]] - t0
        # words with times
        words, cur = [], None
        for k in range(a, b):
            c = txt[k]
            if not mask[k - a] or not c.strip():
                if cur: words.append(cur); cur = None
                continue
            if cur is None: cur = {'w': '', 's': st[k] - t0}
            cur['w'] += c; cur['e'] = en[k] - t0
        if cur: words.append(cur)
        if ln.get('sub'):   # custom subtitle text: spread over the line proportionally
            cs = [ {'text': ' '.join(w['w'] for w in c)} for c in chunk_words([{'w': w} for w in ln['sub'].split()]) ]
            tot = sum(len(c['text']) for c in cs); acc = 0; chunks = []
            for c in cs: chunks.append({'text': c['text'], 'start': round(t + s_line + (e_line - s_line) * acc / tot, 3), 'end': round(t + s_line + (e_line - s_line) * (acc + len(c['text'])) / tot, 3)}); acc += len(c['text'])
        else:
            chunks = [{'text': ' '.join(w['w'] for w in c), 'start': round(t + c[0]['s'], 3), 'end': round(t + c[-1]['e'], 3)} for c in chunk_words(words)]
        # quoted spans (Zoe speaking) -> lip sync windows
        quotes, qs = [], None
        for k in range(a, b):
            if txt[k] == '"':
                if qs is None: qs = k
                else: quotes.append([round(t + st[qs] - t0, 3), round(t + en[k] - t0, 3)]); qs = None
        lines.append({'id': ln['id'], 'text': TAG.sub('', ln['say']), 'start': round(t + s_line, 3), 'end': round(t + e_line, 3), 'zoe': bool(quotes) or bool(ln.get('zoe')),
                      'quotes': quotes, 'who': ln.get('who'), 'chunks': chunks, 'words': [{'w': w['w'], 's': round(t + w['s'], 3), 'e': round(t + w['e'], 3)} for w in words]})
    # end of paragraph: keep audio up to the last character + small tail, then the gap
    end = min(len(x), int((en[-1] - t0 + 0.12) * SR)); x = x[:end]
    fade = min(len(x), int(0.03 * SR)); x[-fade:] *= np.linspace(1, 0, fade)
    audio.append(x); t += len(x) / SR
    gp = P['lines'][-1].get('gap', 0.4); gp *= PGS if PGS is not None else (GSL if gp >= 0.8 else GS)
    g = np.zeros(int(SR * gp), np.float32); audio.append(g); t += len(g) / SR
    print(f"P{P['p']:>3} {len(x) / SR:6.2f}s  {P['text'][:70]}")

wav = np.concatenate(audio)
wav = wav / max(1e-6, np.abs(wav).max()) * 0.89
TEMPO = float(S.get('tempo', 1.0))
if abs(TEMPO - 1) > 1e-3:   # pitch-preserving speed-up, every timestamp scales with it
    tmp_in, tmp_out = os.path.join(CACHE, '_pre_tempo.wav'), os.path.join(CACHE, '_post_tempo.wav')
    sf.write(tmp_in, wav, SR)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp_in, '-af', f'rubberband=tempo={TEMPO}:formant=preserved:pitchq=quality', '-ar', str(SR), tmp_out], check=True)
    wav, _ = sf.read(tmp_out, dtype='float32')
    sc = lambda v: round(v / TEMPO, 3)
    for ln in lines:
        ln['start'], ln['end'] = sc(ln['start']), sc(ln['end'])
        ln['quotes'] = [[sc(a), sc(b)] for a, b in ln['quotes']]
        for c in ln['chunks']: c['start'], c['end'] = sc(c['start']), sc(c['end'])
        for w in ln['words']: w['s'], w['e'] = sc(w['s']), sc(w['e'])
    print('tempo', TEMPO)
os.makedirs(os.path.join(EP, 'audio'), exist_ok=True)
sf.write(os.path.join(EP, 'audio', 'narration.wav'), wav, SR)
hop = SR // FPS
env = [float(np.sqrt(np.mean(wav[i:i + hop] ** 2))) for i in range(0, len(wav), hop)]
mx = max(env) or 1
env = [round(min(1, e / mx * 1.6), 3) for e in env]
json.dump({'fps': FPS, 'duration': round(len(wav) / SR + S.get('tail', 0), 3), 'lines': lines, 'envelope': env},
          open(os.path.join(EP, 'timing.json'), 'w', encoding='utf-8'), indent=1)
print('total', round(len(wav) / SR, 2), 's')
