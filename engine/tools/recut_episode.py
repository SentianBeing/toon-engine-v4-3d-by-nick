import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from eppath import epd, ROOT as EP_ROOT
"""Tighten narration pauses WITHOUT chopping the music: cut picture + narration, then re-mix music/SFX on the new timeline.
Writes <ep>_cut/{timing.json, audio.json, audio/narration.wav, audio/mix.wav} and <ep>_cut/<ep>_cut.mp4.
usage: python tools/recut_episode.py <episode> [--maxgap 0.6] [--protect a-b,...] [--dry]"""
import json, os, re, shutil, subprocess, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); E = os.path.join(HERE, '..', '..', 'episodes')
ep = sys.argv[1]; arg = lambda k, d: sys.argv[sys.argv.index('--' + k) + 1] if '--' + k in sys.argv else d
MAXGAP, PRE = float(arg('maxgap', 0.6)), 0.1
PROTECT = [tuple(map(float, p.split('-'))) for p in arg('protect', '').split(',') if p]
SRC = epd(ep); DST = epd(ep + '_cut') if os.path.exists(epd(ep + '_cut')) else os.path.join(os.path.dirname(SRC), ep + '_cut'); os.makedirs(os.path.join(DST, 'audio'), exist_ok=True)
T = json.load(open(os.path.join(SRC, 'timing.json'), encoding='utf-8')); DUR = T['duration']

# 1) cuts from narration silences (keep MAXGAP of each pause; resume PRE before the voice)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', os.path.join(SRC, 'audio', 'narration.wav'), '-af', f'silencedetect=noise=-40dB:d={MAXGAP + 0.15:.2f}', '-f', 'null', '-'], capture_output=True, text=True).stderr
S = list(zip(map(float, re.findall(r'silence_start: ([\d.]+)', r)), map(float, re.findall(r'silence_end: ([\d.]+)', r))))
cuts = []
for a, b in S:
    if a < 0.4 or b > DUR - 2.5 or any(a < pb and b > pa for pa, pb in PROTECT): continue
    ex = (b - a) - MAXGAP
    if ex >= 0.12: cuts.append((b - PRE - ex, b - PRE))
if '--seam' in sys.argv: cuts.insert(0, (0.02, 0.32))
for e in [p for p in arg('extra', '').split(',') if p]: cuts.append(tuple(map(float, e.split('-'))))   # explicit extra cuts (e.g. a rewind tail)
cuts.sort(); keep, t = [], 0.0
for cs, ce in cuts: keep.append((t, cs)); t = ce
keep.append((t, DUR))
removed = sum(ce - cs for cs, ce in cuts)
print(f'{len(cuts)} cuts, {removed:.1f}s removed: {DUR:.2f} -> {DUR - removed:.2f}')
if '--dry' in sys.argv: sys.exit()

def f(x):  # old time -> new time
    if isinstance(x, (int, float)) is False: return x
    acc = 0.0
    for a, b in keep:
        if x < a: return acc  # inside a cut: snap to the cut point
        if x <= b: return acc + (x - a)
        acc += b - a
    return acc + (x - DUR)

# 2) timing remap
T2 = json.loads(json.dumps(T))
for l in T2['lines']:
    l['start'], l['end'] = f(l['start']), f(l['end'])
    for w in l.get('words', []): w['s'], w['e'] = f(w['s']), f(w['e'])
    for c in l.get('chunks', []): c['start'], c['end'] = f(c['start']), f(c['end'])
    l['quotes'] = [[f(a), f(b)] for a, b in l.get('quotes', [])]
T2['duration'] = f(DUR)
if 'envelope' in T2:   # per-frame voice envelope: resample along the new timeline
    fps = T.get('fps', 24); env = T['envelope']; inv = []
    for i in range(int(T2['duration'] * fps) + 1):
        tn = i / fps; acc = 0.0; to = DUR
        for a, b in keep:
            if tn <= acc + (b - a): to = a + (tn - acc); break
            acc += b - a
        inv.append(env[min(len(env) - 1, int(to * fps))])
    T2['envelope'] = inv
json.dump(T2, open(os.path.join(DST, 'timing.json'), 'w', encoding='utf-8'), ensure_ascii=False)

# 3) audio.json: anchors resolve against the new timing automatically; numeric times are remapped
A = json.load(open(os.path.join(SRC, 'audio.json'), encoding='utf-8'))
for c in A['cues']:
    for k in ('at', 'until'):
        if isinstance(c.get(k), (int, float)): c[k] = f(c[k]) if c[k] < DUR else c[k]
json.dump(A, open(os.path.join(DST, 'audio.json'), 'w', encoding='utf-8'), indent=1)

# 4) narration: splice the keep segments (cuts sit inside silence; 8 ms crossfades)
v, sr = sf.read(os.path.join(SRC, 'audio', 'narration.wav'), dtype='float32'); fd = int(0.008 * sr); parts = []
for a, b in keep:
    seg = v[int(a * sr):int(b * sr)].copy(); ramp = np.linspace(0, 1, fd)
    if seg.ndim > 1: ramp = ramp[:, None]
    if len(seg) > 2 * fd: seg[:fd] *= ramp; seg[-fd:] *= ramp[::-1]
    parts.append(seg)
sf.write(os.path.join(DST, 'audio', 'narration.wav'), np.concatenate(parts), sr, subtype='PCM_16')
mdst = os.path.join(DST, 'audio', 'music')
if os.path.exists(mdst): shutil.rmtree(mdst)
shutil.copytree(os.path.join(SRC, 'audio', 'music'), mdst)

# 5) re-mix music + SFX on the new timeline (music now flows continuously across the cuts)
subprocess.run([sys.executable, os.path.join(HERE, 'mix_audio.py'), DST], check=True)

# 6) picture: ONE pass, frame-exact (select by absolute frame index), so per-segment frame rounding can't accumulate into A/V drift
src_mp4 = os.path.join(SRC, ep + '.mp4'); tmp = os.path.join(DST, '_parts'); os.makedirs(tmp, exist_ok=True)
FPS_ = T.get('fps', 24); fps = str(FPS_)
rng = [(round(a * FPS_), round(b * FPS_)) for a, b in keep]
srcN = int(subprocess.check_output(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', src_mp4]).decode().strip().strip(','))
# frame counts come from each piece's EXACT position on the new (audio) timeline, so the picture is never more than
# half a frame from the voice anywhere (rounding each piece on its own would random-walk a few frames off)
rng, acc = [], 0.0
for a, b in keep:
    o0, o1 = round(acc * FPS_), round((acc + b - a) * FPS_); acc += b - a
    x = round(a * FPS_); y = min(x + (o1 - o0), srcN)   # never ask past the end of the render
    if y > x: rng.append((x, y))
lst = []
for i, (x, y) in enumerate(rng):   # each piece: start a quarter-frame early (lands exactly on frame x) and take exactly y-x frames
    p = os.path.join(tmp, f'p{i:03d}.mp4'); lst.append(p)
    base = ['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{max(0, (x - 0.25) / FPS_):.5f}', '-i', src_mp4, '-frames:v', str(y - x), '-an', '-pix_fmt', 'yuv420p', '-r', fps]
    try: subprocess.run(base + ['-c:v', 'h264_amf', '-quality', 'quality', '-rc', 'vbr_peak', '-b:v', '14M', '-maxrate', '20M', p], check=True)
    except subprocess.CalledProcessError: subprocess.run(base + ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', p], check=True)
with open(os.path.join(tmp, 'list.txt'), 'w') as fh:
    for p in lst: fh.write("file '%s'\n" % os.path.abspath(p).replace(os.sep, '/'))
vid = os.path.join(tmp, 'video.mp4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', os.path.join(tmp, 'list.txt'), '-c', 'copy', vid], check=True)
got = int(subprocess.check_output(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', vid]).decode().strip().strip(','))
nf = sum(y - x for x, y in rng); print(f'picture: expected {nf} frames, got {got} = {got / FPS_:.3f}s (audio {T2["duration"]:.3f}s)')
if got != nf: sys.exit(f'FRAME COUNT MISMATCH {got} != {nf}: refusing to mux (would drift)')
out = os.path.join(DST, ep + '_cut.mp4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', vid, '-i', os.path.join(DST, 'audio', 'mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out], check=True)
print('wrote', out)
try: shutil.rmtree(tmp)
except OSError: pass
