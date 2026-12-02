"""Actually LISTEN to audio (no guesswork): CLAP zero-shot mood/sound scoring + librosa measurements.
  python tools/listen.py <file|dir> [...] [--labels "a|b|c"] [--json out.json]
For each file: samples windows across the track, scores them against text labels with LAION-CLAP (audio-text model),
reports the mood profile (avg + per-window), tempo, loudness, and the strongest 'start' window (where the music is
fully going - good trim-in point). Default labels cover our cue moods + 'sad' so sad tracks can be rejected.
"""
import json, os, sys, warnings
warnings.filterwarnings('ignore')
import numpy as np, librosa, torch
from transformers import ClapModel, ClapProcessor

MOODS = {
    'comedic': 'funny quirky comedic cartoon music', 'upbeat': 'upbeat happy energetic pop music', 'romantic': 'sweet romantic cute love music',
    'creepy': 'creepy eerie unsettling music box', 'tense': 'tense suspense thriller music', 'intense': 'intense dramatic dark action music',
    'calm': 'calm chill relaxed lofi music', 'mystery': 'mysterious whimsical magical music', 'party': 'loud party dance club music',
    'sad': 'sad melancholic depressing slow piano music',
}
_m = _p = None
def _vec(o):   # transformers 5 returns a ModelOutput; the projected embedding is the pooler_output
    return o if torch.is_tensor(o) else (o.pooler_output if getattr(o, 'pooler_output', None) is not None else o[0])
def model():
    global _m, _p
    if _m is None:
        _m = ClapModel.from_pretrained('laion/clap-htsat-unfused'); _p = ClapProcessor.from_pretrained('laion/clap-htsat-unfused'); _m.eval()
    return _m, _p

def listen(path, labels=MOODS, win=10.0, nwin=6):
    y, sr = librosa.load(path, sr=48000, mono=True); dur = len(y) / sr
    starts = np.linspace(0, max(0, dur - win), num=min(nwin, max(1, int(dur // win)))) if dur > win else [0.0]
    clips = [y[int(s * sr): int((s + win) * sr)] for s in starts]
    m, p = model(); keys = list(labels); texts = [labels[k] for k in keys]
    with torch.no_grad():
        ti = p(text=texts, return_tensors='pt', padding=True); te = _vec(m.get_text_features(**ti)); te = te / te.norm(dim=-1, keepdim=True)
        ai = p(audio=clips, sampling_rate=48000, return_tensors='pt'); ae = _vec(m.get_audio_features(**ai)); ae = ae / ae.norm(dim=-1, keepdim=True)
        sims = (ae @ te.T * 20).softmax(dim=-1).numpy()   # per window, distribution over labels
    avg = sims.mean(0); prof = {k: round(float(v), 3) for k, v in sorted(zip(keys, avg), key=lambda kv: -kv[1])}
    rms = [float(np.sqrt((c ** 2).mean() + 1e-12)) for c in clips]
    y22 = librosa.resample(y[: int(min(dur, 60) * sr)], orig_sr=sr, target_sr=22050); tempo = float(np.atleast_1d(librosa.beat.beat_track(y=y22, sr=22050)[0])[0])
    best = int(np.argmax(rms))
    return {'file': os.path.basename(path), 'dur': round(dur, 1), 'tempo': round(tempo), 'loud_db': round(20 * np.log10(np.mean(rms) + 1e-9), 1),
            'mood': prof, 'top': next(iter(prof)), 'sad': prof.get('sad', 0), 'best_start': round(float(starts[best]), 1),
            'windows': [{'t': round(float(s), 1), 'top': keys[int(np.argmax(w))], 'p': round(float(w.max()), 2)} for s, w in zip(starts, sims)]}

if __name__ == '__main__':
    args = sys.argv[1:]; out = None; labels = MOODS
    if '--json' in args: i = args.index('--json'); out = args[i + 1]; del args[i:i + 2]
    if '--labels' in args: i = args.index('--labels'); labels = {l: l for l in args[i + 1].split('|')}; del args[i:i + 2]
    files = []
    for a in args: files += [os.path.join(a, f) for f in sorted(os.listdir(a)) if f.lower().endswith(('.mp3', '.wav', '.ogg', '.flac'))] if os.path.isdir(a) else [a]
    res = []
    for f in files:
        try: r = listen(f, labels); res.append(r); print(f"{r['file'][:40]:40s} {r['dur']:6.1f}s {r['tempo']:4d}bpm {r['loud_db']:6.1f}dB | " + ' '.join(f"{k}:{v:.2f}" for k, v in list(r['mood'].items())[:4]) + f" | sad {r['sad']:.2f} | start@{r['best_start']}")
        except Exception as e: print('ERR', f, e)
    if out: json.dump(res, open(out, 'w', encoding='utf-8'), indent=1)
