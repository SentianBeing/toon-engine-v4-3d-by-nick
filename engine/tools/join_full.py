import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from eppath import epd, ROOT as EP_ROOT
"""Join the hook + main episode into the final video (re-encoded once so the seam is clean), -14 LUFS.
usage: python tools/join_full.py [hook_ep main_ep out.mp4]"""
import os, subprocess
E = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'episodes')
import sys
A = sys.argv[1:] or ['ghost_hook', 'ghost_main', 'What_If_Your_Crush_Became_a_Ghost_FULL.mp4']
hook, main = os.path.join(epd(A[0]), A[0] + '.mp4'), os.path.join(epd(A[1]), A[1] + '.mp4')
out = os.path.join(epd(A[2]))
fc = '[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a0];[a0]loudnorm=I=-14:TP=-1.5:LRA=11[a]'
base = ['ffmpeg', '-y', '-loglevel', 'error', '-i', hook, '-i', main, '-filter_complex', fc, '-map', '[v]', '-map', '[a]', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-pix_fmt', 'yuv420p', '-movflags', '+faststart']
try:
    subprocess.run(base + ['-c:v', 'h264_amf', '-quality', 'quality', '-rc', 'vbr_peak', '-b:v', '14M', '-maxrate', '20M', out], check=True); print('AMF')
except subprocess.CalledProcessError:
    subprocess.run(base + ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', out], check=True); print('x264')
print('wrote', out)
