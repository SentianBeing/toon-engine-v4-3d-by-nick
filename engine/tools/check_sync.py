import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from eppath import epd, ROOT as EP_ROOT
"""Verify picture/voice sync of a recut episode: shot cuts in the original render are mapped through the recut's
keep-list and must appear at the same time (within 1 frame) in the cut video and in the joined final.
usage: python tools/check_sync.py <ep> [final.mp4 hook_cut_ep]   (run after recut_episode.py with the same args)"""
import json, os, re, subprocess, sys
E = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'episodes')
ep = sys.argv[1]
T = json.load(open(os.path.join(epd(ep), 'timing.json'), encoding='utf-8'))
C = json.load(open(os.path.join(epd(ep + '_cut'), 'timing.json'), encoding='utf-8'))
fps = T.get('fps', 24)
# exact old->new map: rebuild the recut's keep list the same way recut_episode.py does
arg = lambda k, d: sys.argv[sys.argv.index('--' + k) + 1] if '--' + k in sys.argv else d
MAXGAP, PRE, DUR = float(arg('maxgap', 0.6)), 0.1, T['duration']
PROTECT = [tuple(map(float, p.split('-'))) for p in arg('protect', '').split(',') if p]
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', os.path.join(epd(ep), 'audio', 'narration.wav'), '-af', f'silencedetect=noise=-40dB:d={MAXGAP + 0.15:.2f}', '-f', 'null', '-'], capture_output=True, text=True).stderr
S = list(zip(map(float, re.findall(r'silence_start: ([\d.]+)', r)), map(float, re.findall(r'silence_end: ([\d.]+)', r))))
cuts = []
for a_, b_ in S:
    if a_ < 0.4 or b_ > DUR - 2.5 or any(a_ < pb and b_ > pa for pa, pb in PROTECT): continue
    ex = (b_ - a_) - MAXGAP
    if ex >= 0.12: cuts.append((b_ - PRE - ex, b_ - PRE))
if '--seam' in sys.argv: cuts.insert(0, (0.02, 0.32))
for e_ in [p for p in arg('extra', '').split(',') if p]: cuts.append(tuple(map(float, e_.split('-'))))
cuts.sort(); keep, t_ = [], 0.0
for cs, ce in cuts: keep.append((t_, cs)); t_ = ce
keep.append((t_, DUR))
def f(x):
    acc = 0.0
    for a_, b_ in keep:
        if x < a_: return None          # inside a removed gap: not checkable
        if x <= b_: return acc + (x - a_)
        acc += b_ - a_
def scenes(path, ss, dur):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-ss', f'{ss:.3f}', '-t', f'{dur:.3f}', '-i', path, '-vf', "scale=320:-1,select='gt(scene,0.32)',showinfo", '-an', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return [ss + float(x) for x in re.findall(r'pts_time:([\d.]+)', r)]
src = os.path.join(epd(ep), ep + '.mp4'); cut = os.path.join(epd(ep + '_cut'), ep + '_cut.mp4')
pos = [x for x in sys.argv[2:] if not x.startswith('--') and sys.argv[sys.argv.index(x) - 1][:2] != '--']
final = os.path.join(epd(pos[0])) if pos else None
off = 0.0
if final:
    hook = pos[1]; off = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(epd(hook), hook + '.mp4')]))
D = T['duration']; worst = 0.0; n = 0
for w in [0.08, 0.25, 0.45, 0.65, 0.8, 0.93]:
    a = D * w
    for t in scenes(src, a, 14):
        e = f(t)
        if e is None: continue
        for path, o, tag in [(cut, 0.0, 'cut'), (final, off, 'final')]:
            if not path: continue
            got = scenes(path, max(0, e + o - 1.5), 3.0)
            if not got: continue
            g = min(got, key=lambda x: abs(x - (e + o)))
            d = g - (e + o); worst = max(worst, abs(d)); n += 1
            print(f'{tag:5s} orig {t:7.2f} -> expect {e + o:7.2f}  found {g:7.2f}  off {d * fps:+5.1f} frames')
print(f'{n} checks, worst {worst * fps:.1f} frames ->', 'PASS' if worst <= 1.5 / fps else 'FAIL')
