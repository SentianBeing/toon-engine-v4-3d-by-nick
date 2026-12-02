"""Original score for the ghost-crush hook: pizzicato strings + piano (+ a little celesta / low strings).
Writes MIDI per cue and renders it with FluidSynth + GeneralUser GS (free soundfont).
usage: python tools/compose_music.py <episode_dir>  -> <ep>/audio/music/<cue>.wav (+ .mid)
Cue start times are set in the episode's audio.json; these are just the stems.
"""
import os, subprocess, sys
import mido

EP = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else '.'
HERE = os.path.dirname(os.path.abspath(__file__))
FS = os.path.join(HERE, 'bin', 'dl_fluid', 'fluidsynth-v2.6.2-win10-x64-cpp11', 'bin', 'fluidsynth.exe')
SF = os.path.join(HERE, '..', 'models', 'sf2', 'GeneralUser-GS.sf2')
OUT = os.path.join(EP, 'audio', 'music'); os.makedirs(OUT, exist_ok=True)
TPB = 480
PIANO, CELESTA, PIZZ, STRINGS, CONTRABASS, GLOCK = 0, 8, 45, 48, 43, 9
NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
def n(s):  # 'A3' -> midi
    name, octv = (s[:-1], int(s[-1])) if s[-2] not in '-' else (s[:-2], -int(s[-1]))
    return 12 * (octv + 1) + NOTE[name]

class Song:
    def __init__(s, bpm): s.bpm = bpm; s.ev = []; s.prog = {}
    def inst(s, ch, prog, vol=100, pan=64, rev=40): s.prog[ch] = (prog, vol, pan, rev)
    def note(s, ch, beat, dur, pitch, vel=80):
        p = n(pitch) if isinstance(pitch, str) else pitch
        s.ev.append((int(beat * TPB), 'on', ch, p, vel)); s.ev.append((int((beat + dur) * TPB), 'off', ch, p, 0))
    def chord(s, ch, beat, dur, pitches, vel=70, roll=0.0):
        for i, p in enumerate(pitches): s.note(ch, beat + i * roll, dur, p, vel)
    def save(s, path, tail_beats=4):
        mid = mido.MidiFile(ticks_per_beat=TPB); tr = mido.MidiTrack(); mid.tracks.append(tr)
        tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(s.bpm)))
        for ch, (prog, vol, pan, rev) in s.prog.items():
            tr += [mido.Message('program_change', channel=ch, program=prog), mido.Message('control_change', channel=ch, control=7, value=vol),
                   mido.Message('control_change', channel=ch, control=10, value=pan), mido.Message('control_change', channel=ch, control=91, value=rev)]
        ev = sorted(s.ev, key=lambda e: (e[0], e[1] == 'on'))
        last = max(e[0] for e in ev) + tail_beats * TPB
        t = 0
        for tick, kind, ch, p, vel in ev:
            tr.append(mido.Message('note_on' if kind == 'on' else 'note_off', channel=ch, note=p, velocity=vel, time=tick - t)); t = tick
        tr.append(mido.MetaMessage('end_of_track', time=last - t))
        mid.save(path)

def render(name, song):
    mp = os.path.join(OUT, name + '.mid'); wp = os.path.join(OUT, name + '.wav')
    song.save(mp)
    subprocess.run([FS, '-ni', '-q', '-g', '0.7', '-r', '44100', '-R', '1', '-C', '1',
                    '-o', 'synth.reverb.room-size=0.62', '-o', 'synth.reverb.width=0.9', '-o', 'synth.reverb.level=0.55',
                    '-F', wp, SF, mp], check=True)
    print('rendered', name)

# ------------------------------------------------------------ A: funeral piano (sad, sparse) 60 bpm, 4 bars
def cue_funeral():
    s = Song(60); s.inst(0, PIANO, 92, 60, 70)
    prog = [('A2', ['A3', 'C4', 'E4']), ('F2', ['F3', 'A3', 'C4']), ('C3', ['G3', 'C4', 'E4']), ('E2', ['G#3', 'B3', 'E4'])]
    mel = [[('E5', 0, 1.5), ('D5', 1.5, 0.5), ('C5', 2, 2)], [('C5', 0, 1), ('A4', 1, 1), ('C5', 2, 1), ('F5', 3, 1)],
           [('E5', 0, 2), ('G4', 2, 1), ('C5', 3, 1)], [('B4', 0, 1.5), ('G#4', 1.5, 0.5), ('E4', 2, 2)]]
    for b, (bass, ch) in enumerate(prog):
        base = b * 4
        s.note(0, base, 4, bass, 58)
        for k, p in enumerate(ch * 2): s.note(0, base + k * 0.5, 0.9, p, 34 + (k % 3) * 3)     # soft broken chord
        for p, o, d in mel[b]: s.note(0, base + o, d, p, 56)
    return s

# ------------------------------------------------------------ B: ghost-comedy pizzicato, 108 bpm, 20 bars (A A' B A'' tag)
def cue_ghost_pizz():
    s = Song(108)
    s.inst(0, PIZZ, 100, 40, 30)     # violins pizz (left)
    s.inst(1, PIZZ, 110, 88, 25)     # cello/bass pizz (right)
    s.inst(2, PIANO, 72, 64, 35)     # piano plinks
    s.inst(3, GLOCK, 46, 70, 60)     # tiny ghostly sparkle
    bass = {'Am': ['A2', 'E2'], 'Dm': ['D2', 'A2'], 'E': ['E2', 'B1'], 'F': ['F2', 'C3'], 'C': ['C3', 'G2'], 'G': ['G2', 'D2']}
    chords = {'Am': ['A4', 'C5', 'E5'], 'Dm': ['D4', 'F4', 'A4'], 'E': ['G#4', 'B4', 'E5'], 'F': ['F4', 'A4', 'C5'], 'C': ['E4', 'G4', 'C5'], 'G': ['D4', 'G4', 'B4']}
    form = ['Am', 'Am', 'Dm', 'E', 'Am', 'Am', 'F', 'E',      # A, A'
            'F', 'G', 'C', 'Am', 'Dm', 'Dm', 'E', 'E',        # B
            'Am', 'Dm', 'E', 'Am']                             # A'' tag
    # tip-toe motif (violins pizz), sneaky chromatic walk
    motif = [('E5', 0), ('C5', 0.5), ('A4', 1), ('B4', 1.5), ('C5', 2.5), ('D#5', 3), ('E5', 3.5)]
    motifB = [('A5', 0), ('G5', 0.5), ('F5', 1), ('E5', 1.5), ('D5', 2.5), ('C5', 3), ('B4', 3.5)]
    for b, c in enumerate(form):
        t = b * 4
        lo, hi = bass[c]
        s.note(1, t, 0.5, lo, 92); s.note(1, t + 2, 0.5, hi, 80)                     # oom ... pah
        if b % 2: s.note(1, t + 3.5, 0.4, lo, 70)
        for off in (1, 3): s.chord(0, t + off, 0.4, chords[c], 58)                    # offbeat plucks
        sec = 'B' if 8 <= b < 16 else 'A'
        if b % 2 == 0 and b < 18:
            for p, o in (motifB if sec == 'B' else motif):
                s.note(0, t + o, 0.35, p, 76)
        if b % 4 == 3: s.note(2, t + 3.5, 0.25, 'E6', 50); s.note(2, t + 3.75, 0.25, 'D#6', 46)   # piano "hm?"
        if b % 4 == 1: s.note(3, t + 2.5, 1, 'E6', 40)
        if sec == 'B': s.note(2, t, 0.3, chords[c][2].replace('5', '6').replace('4', '5'), 44)
    s.chord(0, 80, 1, ['A4', 'C5', 'E5', 'A5'], 80); s.note(1, 80, 1, 'A1', 100)              # button ending
    return s

# ------------------------------------------------------------ D: glare tension, 72 bpm pizz cello pulses + low piano
def cue_glare():
    s = Song(72); s.inst(0, PIZZ, 112, 64, 30); s.inst(1, PIANO, 80, 64, 40)
    s.chord(1, 0, 6, ['A1', 'E2', 'Bb2'], 70)
    for k in range(9): s.note(0, k, 0.4, 'A2' if k % 4 != 3 else 'Bb2', 70 + k * 4)
    s.chord(1, 8, 2, ['A1', 'A2'], 90)
    return s

# ------------------------------------------------------------ E: "you can see me?" wonder: piano + celesta, 84 bpm, 4 bars
def cue_wonder():
    s = Song(84); s.inst(0, PIANO, 86, 64, 60); s.inst(1, CELESTA, 70, 76, 70)
    prog = [['F3', 'A3', 'C4', 'E4'], ['E3', 'G3', 'B3', 'D4'], ['D3', 'F3', 'A3', 'C4'], ['C3', 'E3', 'G3', 'B3']]
    for b, ch in enumerate(prog):
        s.chord(0, b * 4, 4, ch, 44, roll=0.12)
        for k, p in enumerate(['E5', 'C6', 'A5', 'G5'] if b % 2 == 0 else ['D5', 'B5', 'G5', 'E5']): s.note(1, b * 4 + 1 + k * 0.75, 0.7, p, 52)
    return s

# ------------------------------------------------------------ F: the cold / "who killed me": low strings + piano ostinato, crescendo
def cue_cold():
    s = Song(76); s.inst(0, STRINGS, 96, 64, 70); s.inst(1, PIANO, 90, 64, 45); s.inst(2, CONTRABASS, 90, 64, 50)
    roots = ['D2', 'D2', 'Bb1', 'A1', 'D2', 'D2', 'Bb1', 'A1', 'D2', 'Eb2', 'D2', 'D2']
    for b, r in enumerate(roots[:9]):
        t = b * 2
        s.chord(0, t, 2.05, [n(r) + 12, n(r) + 19, n(r) + 24], 40 + b * 5)
        s.note(2, t, 2, r, 50 + b * 4)
        for k in range(4): s.note(1, t + k * 0.5, 0.45, ['D4', 'F4', 'A4', 'F4'][k] if r != 'Bb1' else ['D4', 'F4', 'Bb4', 'F4'][k], 34 + b * 3)
    s.chord(1, 18, 4, ['D1', 'D2', 'A2', 'D3', 'F3'], 110)       # the hit, timed to "...killed me."
    s.chord(0, 18, 4, ['D3', 'A3', 'D4'], 100)
    return s

# ------------------------------------------------------------ G: "something is seriously wrong here" quick comedic bounce
def cue_wrong():
    s = Song(132); s.inst(0, PIZZ, 104, 50, 30); s.inst(1, PIANO, 80, 64, 30)
    for k, (p, b) in enumerate([('A3', 'A2'), ('C4', 'E2'), ('E4', 'A2'), ('D#4', 'B1'), ('E4', 'E2'), ('B3', 'E2')]):
        s.note(0, k * 0.5, 0.3, p, 80); s.note(0, k * 0.5, 0.3, b, 70)
    s.note(1, 3.0, 0.4, 'E5', 70); s.note(1, 3.25, 0.4, 'D#5', 66); s.note(1, 3.5, 1, 'E5', 60)
    return s

if __name__ == '__main__':
    for name, fn in [('A_funeral_piano', cue_funeral), ('B_ghost_pizzicato', cue_ghost_pizz), ('D_glare', cue_glare),
                     ('E_wonder', cue_wonder), ('F_cold', cue_cold), ('G_wrong', cue_wrong)]:
        render(name, fn())
