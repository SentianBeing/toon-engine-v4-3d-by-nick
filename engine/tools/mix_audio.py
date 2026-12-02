"""Mix narration + music stems + SFX into <ep>/audio/mix.wav from <ep>/audio.json.
usage: python tools/mix_audio.py <episode_dir>
Time expressions (anchored to timing.json): 12.5 | "L06" (line start) | "L06.end" | "L22@0.5" (fraction) | "L22@0.5+0.05"
Cue fields: file (relative to engine/assets or the episode, or "synth:pop|tick|crackle|whoosh"), at, gain (dB),
  until (cut time), fadeIn, fadeOut, trim [start,end] in the source, loop, lowpass (Hz), duck (dB under voice, music default 8),
  mutes [[a,b],...] (time expr pairs, music drops out for comic beats), reverse, rate (playback speed), norm (target RMS dBFS for stems)
"""
import json, os, re, sys, subprocess
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

EP = os.path.abspath(sys.argv[1]);
if not os.path.isdir(EP):   # episodes now live in episodes/<Concept>/<ep>/: accept a bare name or an old flat path
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from eppath import epd; EP = epd(os.path.basename(EP.rstrip('/').rstrip(chr(92))))
HERE =os.path.dirname(os.path.abspath(__file__)); ENG = os.path.join(HERE, '..')
SR = 44100
T = json.load(open(os.path.join(EP, 'timing.json'), encoding='utf-8'))
L = {l['id']: l for l in T['lines']}
A = json.load(open(os.path.join(EP, 'audio.json'), encoding='utf-8'))
DUR = T['duration'] + A.get('tail', 0)
N = int(DUR * SR)

def tx(e):
    if isinstance(e, (int, float)): return float(e)
    m = re.fullmatch(r'([A-Z]\d+)(?:\.(end)|@([\d.]+))?([+-][\d.]+)?', e.strip())
    if not m: raise ValueError(e)
    l = L[m.group(1)]
    t = l['end'] if m.group(2) else (l['start'] + (l['end'] - l['start']) * float(m.group(3)) if m.group(3) else l['start'])
    return t + float(m.group(4) or 0)

def load(path):
    if path.startswith('synth:'): return synth(path[6:])
    cands = [path] + ([path[:-4] + '.mp3'] if path.endswith('.wav') else [])
    for base in (os.path.join(ENG, 'assets'), EP, ENG):
        hit = [os.path.join(base, q) for q in cands if os.path.exists(os.path.join(base, q))]
        if hit: p = hit[0]; break
    else:
        m = re.fullmatch(r'sfx/mixkit/(\d+)\.(wav|mp3)', path.replace(chr(92), '/'))
        if not m: raise FileNotFoundError(path)
        sys.path.insert(0, HERE); import sfx_mixkit; sfx_mixkit.get([int(m.group(1))])   # Mixkit SFX are not in git: fetched on first use
        return load(path)
    if p.lower().endswith('.mp3'):
        wav = p[:-4] + '.decoded.wav'
        if not os.path.exists(wav): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-ar', str(SR), wav], check=True)
        p = wav
    x, sr = sf.read(p, dtype='float32', always_2d=True)
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    x = x[:, :2]
    if sr != SR: x = resample_poly(x, SR, sr, axis=0).astype(np.float32)
    return x

def synth(kind):
    t = lambda d: np.arange(int(d * SR)) / SR
    if kind == 'pop':      # bubbly UI pop for tags
        tt = t(0.14); f = 900 * np.exp(-tt * 18) + 380; y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30)
    elif kind == 'tick':   # counter tick
        tt = t(0.03); y = np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 220)
    elif kind == 'crackle':  # ice forming: dense random clicks through a high-pass, swelling
        tt = t(1.6); rng = np.random.default_rng(3); y = (rng.random(len(tt)) < 0.004 * (0.3 + tt)) * rng.uniform(-1, 1, len(tt))
        y = sosfilt(butter(2, 2500, 'hp', fs=SR, output='sos'), y) * 2.5
    elif kind == 'whoosh':
        tt = t(0.6); rng = np.random.default_rng(5); y = rng.normal(0, 1, len(tt)) * np.sin(np.pi * tt / 0.6) ** 2
        y = sosfilt(butter(2, [400, 3000], 'bp', fs=SR, output='sos'), y) * 0.6
    else: raise ValueError(kind)
    y = y.astype(np.float32); return np.stack([y, y], 1)

def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)

# ---- voice
v, sr = sf.read(os.path.join(EP, 'audio', 'narration.wav'), dtype='float32')
if sr != SR: v = resample_poly(v, SR, sr).astype(np.float32)
voice = np.zeros((N, 2), np.float32); voice[:min(N, len(v)), :] = v[:N, None]
voice *= 10 ** (A.get('voiceGain', 0) / 20)
# voice activity envelope for ducking (attack 25ms / release 350ms)
hop = 441; e = np.sqrt(np.convolve(v[:N] ** 2, np.ones(hop) / hop, 'same')) if len(v) else np.zeros(N)
act = (e > 0.02).astype(np.float32)
env = np.zeros(N, np.float32); a_up, a_dn = 1 - np.exp(-1 / (0.025 * SR)), 1 - np.exp(-1 / (0.35 * SR))
# fast IIR in blocks (vectorised-ish)
acc = 0.0; step = 64
for i in range(0, N, step):
    tgt = act[min(i, len(act) - 1)] if i < len(act) else 0.0
    k = a_up if tgt > acc else a_dn
    acc += (tgt - acc) * (1 - (1 - k) ** step); env[i:i + step] = acc

music = np.zeros((N, 2), np.float32); sfx = np.zeros((N, 2), np.float32)
for c in A['cues']:
    x = load(c['file'])
    if c.get('trim'): x = x[int(c['trim'][0] * SR):int(c['trim'][1] * SR) if c['trim'][1] else None]
    if c.get('rate'): x = resample_poly(x, 100, int(100 * c['rate']), axis=0).astype(np.float32)
    if c.get('reverse'): x = x[::-1].copy()
    if c.get('lowpass'): x = sosfilt(butter(2, c['lowpass'], 'lp', fs=SR, output='sos'), x, axis=0).astype(np.float32)
    if c.get('highpass'): x = sosfilt(butter(2, c['highpass'], 'hp', fs=SR, output='sos'), x, axis=0).astype(np.float32)
    if 'norm' in c: x *= 10 ** ((c['norm'] - rms_db(x)) / 20)
    t0 = tx(c['at']); t1 = tx(c['until']) if 'until' in c else t0 + len(x) / SR
    if c.get('loop') and len(x): reps = int(np.ceil((t1 - t0) * SR / len(x))) + 1; x = np.concatenate([x] * reps)
    n = max(0, min(len(x), int((t1 - t0) * SR), N - int(t0 * SR)))
    if n <= 0: continue
    seg = x[:n].copy() * 10 ** (c.get('gain', 0) / 20)
    fi, fo = int(c.get('fadeIn', 0.01) * SR), int(c.get('fadeOut', 0.03) * SR)
    if fi: seg[:fi] *= np.linspace(0, 1, min(fi, n))[:, None][:len(seg[:fi])]
    if fo: seg[-fo:] *= np.linspace(1, 0, min(fo, n))[:, None][-len(seg[-fo:]):]
    i0 = int(t0 * SR)
    if c.get('mutes'):
        g = np.ones(n, np.float32)
        for a, b in c['mutes']:
            a, b = int((tx(a) - t0) * SR), int((tx(b) - t0) * SR); f = int(0.04 * SR)
            if b <= 0 or a >= n: continue
            a, b = max(0, a), min(n, b); g[a:b] = 0
            g[max(0, a - f):a] = np.minimum(g[max(0, a - f):a], np.linspace(1, 0, a - max(0, a - f)))
            g[b:min(n, b + f)] = np.minimum(g[b:min(n, b + f)], np.linspace(0, 1, min(n, b + f) - b))
        seg *= g[:, None]
    is_music = c.get('type', 'sfx') == 'music'
    duck = c.get('duck', 8 if is_music else 0)
    if duck: seg *= (1 - env[i0:i0 + n] * (1 - 10 ** (-duck / 20)))[:, None]
    (music if is_music else sfx)[i0:i0 + n] += seg
    print(f"{'M' if is_music else 'S'} {t0:7.2f}-{t0 + n / SR:7.2f}  {c['file'][:46]:46s} {c.get('gain', 0):+.0f}dB")

mix = voice + music * 10 ** (A.get('musicGain', 0) / 20) + sfx * 10 ** (A.get('sfxGain', 0) / 20)
# gentle bus limiter: soft-clip above -1 dBFS
pk = np.abs(mix).max(); lim = 10 ** (-1 / 20)
mix = np.where(np.abs(mix) > lim * 0.8, np.sign(mix) * (lim * 0.8 + (lim * 0.2) * np.tanh((np.abs(mix) - lim * 0.8) / (lim * 0.2))), mix)
os.makedirs(os.path.join(EP, 'audio'), exist_ok=True)
sf.write(os.path.join(EP, 'audio', 'mix.wav'), mix.astype(np.float32), SR, subtype='PCM_16')
sf.write(os.path.join(EP, 'audio', 'music_stem.wav'), music.astype(np.float32), SR, subtype='PCM_16')
sf.write(os.path.join(EP, 'audio', 'sfx_stem.wav'), sfx.astype(np.float32), SR, subtype='PCM_16')
print('mix', round(DUR, 2), 's | peak in', round(20 * np.log10(pk + 1e-9), 1), 'dB | voice rms', round(rms_db(voice), 1), '| music rms', round(rms_db(music), 1), '| sfx rms', round(rms_db(sfx), 1))
