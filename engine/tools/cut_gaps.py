import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from eppath import epd, ROOT as EP_ROOT
"""Tighten dead air in the final video: every narration pause longer than MAXGAP is shortened to MAXGAP by removing
the excess just before the next line starts (so the cut lands on the incoming shot cut). Protected windows are kept.
usage: python tools/cut_gaps.py in.mp4 out.mp4 [--dry]"""
import re, subprocess, sys, os
MAXGAP, PRE = 0.6, 0.1             # keep 1.0 s of pause; resume 0.12 s before the voice comes back
src, out = sys.argv[1], sys.argv[2]
dry = '--dry' in sys.argv
# silences from the final mix voice: detect on the joined file's narration-only proxy = combined narration wavs
E = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'episodes')
HOOK = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(epd('bully_hook'), 'bully_hook.mp4')]))
PROTECT = [(527.0 + HOOK, 532.0 + HOOK)]   # main-episode BANG beat, in joined-file time
def sil(wav, off):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'silencedetect=noise=-40dB:d=%.2f' % (MAXGAP + 0.15), '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', r)]; e = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r)]
    return [(a + off, b + off) for a, b in zip(s, e)]
S = sil(os.path.join(epd('bully_hook'), 'audio', 'narration.wav'), 0) + sil(os.path.join(epd('bully_main'), 'audio', 'narration.wav'), HOOK)
total = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]))
cuts = [(HOOK + 0.02, HOOK + 0.32)]   # main opens with 0.5 s of silence right after the hook's rewind: trim the seam
for a, b in S:
    if a < 2.0 or b > total - 3.0: continue                       # leave the cold open and the end card alone
    if any(a < pb and b > pa for pa, pb in PROTECT): continue
    excess = (b - a) - MAXGAP
    if excess < 0.15: continue
    ce = b - PRE; cs = ce - excess
    cuts.append((cs, ce))
cuts = [c for c in cuts if not (HOOK - 2.5 < c[0] < HOOK)]
cuts.append((HOOK - 2.0, HOOK - 0.95))   # hook rewind tail: keep 0.3 s of rewind + the 0.9 s fade
cuts.sort()
keep, t = [], 0.0
for cs, ce in cuts: keep.append((t, cs)); t = ce
keep.append((t, total))
removed = sum(ce - cs for cs, ce in cuts)
for cs, ce in cuts: print(f'cut {cs:7.2f}-{ce:7.2f} ({ce - cs:.2f}s)')
print(f'{len(cuts)} cuts, {removed:.1f}s removed: {total:.1f}s -> {total - removed:.1f}s')
if dry: sys.exit()
F = 0.012
tmp = out + '_parts'; os.makedirs(tmp, exist_ok=True)
enc_amf = ['-c:v', 'h264_amf', '-quality', 'quality', '-rc', 'vbr_peak', '-b:v', '14M', '-maxrate', '20M']
enc_x264 = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18']
lst = []
for i, (a, b) in enumerate(keep):
    d = b - a; f = os.path.join(tmp, f'p{i:02d}.mp4'); lst.append(f)
    base = ['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{a:.4f}', '-i', src, '-t', f'{d:.4f}', '-af', f'afade=t=in:d={F},afade=t=out:st={max(0, d - F):.4f}:d={F}',
            '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-pix_fmt', 'yuv420p', '-r', '24']
    try: subprocess.run(base + enc_amf + [f], check=True)
    except subprocess.CalledProcessError: subprocess.run(base + enc_x264 + [f], check=True)
    print('part', i, f'{d:.2f}s', flush=True)
with open(os.path.join(tmp, 'list.txt'), 'w') as fh:
    for f in lst: fh.write("file '%s'\n" % os.path.abspath(f).replace(os.sep, '/'))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', os.path.join(tmp, 'list.txt'), '-c', 'copy', '-movflags', '+faststart', out], check=True)
import shutil; shutil.rmtree(tmp); print('wrote', out)
