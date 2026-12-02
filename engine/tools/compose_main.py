"""Score for the main episode: original cues in the hook's palette (pizzicato strings + piano, a little celesta,
strings, harpsichord for the Ben Franklin explainer, a waltz for the dance). Renders with FluidSynth (see compose_music.py).
usage: python tools/compose_main.py <episode_dir>"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import compose_music as CM
from compose_music import Song, n, PIANO, CELESTA, PIZZ, STRINGS, CONTRABASS, GLOCK
CM.OUT = os.path.join(os.path.abspath(sys.argv[1]), 'audio', 'music'); os.makedirs(CM.OUT, exist_ok=True)
HARPSI, CLARINET, FLUTE, VIBES = 6, 71, 73, 11

CH = {'C': ['C4', 'E4', 'G4'], 'Am': ['A3', 'C4', 'E4'], 'F': ['F3', 'A3', 'C4'], 'G': ['G3', 'B3', 'D4'], 'Dm': ['D4', 'F4', 'A4'], 'Em': ['E4', 'G4', 'B4'], 'E': ['G#3', 'B3', 'E4'],
      'Bb': ['Bb3', 'D4', 'F4'], 'D': ['D4', 'F#4', 'A4'], 'Cmaj7': ['C4', 'E4', 'G4', 'B4'], 'Fmaj7': ['F3', 'A3', 'C4', 'E4'], 'Am7': ['A3', 'C4', 'E4', 'G4'], 'Dm7': ['D4', 'F4', 'A4', 'C5'], 'G7': ['G3', 'B3', 'D4', 'F4'], 'Em7': ['E4', 'G4', 'B4', 'D5']}
ROOT = {k: v[0][:-1] for k, v in CH.items()}
def bass(c, octv=2): return ROOT[c] + str(octv)
def up(p, k=12): return n(p) + k

def pizz_bed(bpm, prog, motif, bars, vol=100, glock=True, piano_hm=True, sparse=False):
    s = Song(bpm); s.inst(0, PIZZ, vol, 40, 30); s.inst(1, PIZZ, vol + 10, 88, 25); s.inst(2, PIANO, 72, 64, 35); s.inst(3, GLOCK, 46, 70, 60)
    for b in range(bars):
        c = prog[b % len(prog)]; t = b * 4
        s.note(1, t, 0.5, bass(c), 90); s.note(1, t + 2, 0.5, bass(c, 2) if not sparse else bass(c), 76)
        if not sparse: [s.chord(0, t + o, 0.35, CH[c][:3], 54) for o in (1, 3)]
        if b % 2 == 0: [s.note(0, t + o, 0.33, up(p, 12) if b % 4 == 2 else p, 74) for p, o in motif]
        if piano_hm and b % 4 == 3: s.note(2, t + 3.5, 0.25, 'E6', 46)
        if glock and b % 4 == 1: s.note(3, t + 2.5, 1, 'E6', 38)
    return s

def piano_bed(bpm, prog, bars, mel=None, cel=False, strings=False, vel=46, roll=0.1):
    s = Song(bpm); s.inst(0, PIANO, 88, 64, 60); s.inst(1, CELESTA, 66, 76, 70); s.inst(2, STRINGS, 70, 64, 80)
    for b in range(bars):
        c = prog[b % len(prog)]; t = b * 4
        s.note(0, t, 4, bass(c, 2), vel + 8)
        for k, p in enumerate((CH[c] * 2)[:6]): s.note(0, t + k * 0.5 + 1, 0.9, p, vel - 8 + (k % 3) * 3)
        if strings: s.chord(2, t, 4.05, [bass(c, 3)] + CH[c][:3], 40 + min(30, b * 2))
        if mel: [s.note(0, t + o, d, p, vel + 12) for p, o, d in mel[b % len(mel)]]
        if cel and b % 2 == 1: [s.note(1, t + 0.5 + i * 0.75, 0.7, up(p, 12), 46) for i, p in enumerate(CH[c][:3])]
    return s

def minuet(bars=10):   # harpsichord, 1730s Philadelphia
    s = Song(112); s.inst(0, HARPSI, 96, 64, 40)
    prog = ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'C']; mel = ['E5', 'G5', 'C6', 'B5', 'A5', 'G5', 'F5', 'E5', 'D5', 'G5', 'F5', 'E5']
    for b in range(bars):
        c = prog[b % len(prog)]; t = b * 3
        s.note(0, t, 1, bass(c, 3), 70); s.chord(0, t + 1, 0.5, CH[c][:2], 55); s.chord(0, t + 2, 0.5, CH[c][:2], 55)
        for k in range(3): s.note(0, t + k, 0.9, mel[(b * 3 + k) % len(mel)], 74)
    return s

def waltz(bars, bpm=84, swell_at=None):
    s = Song(bpm); s.inst(0, PIANO, 92, 60, 70); s.inst(1, PIZZ, 96, 80, 40); s.inst(2, STRINGS, 74, 64, 85); s.inst(3, CELESTA, 60, 76, 70)
    prog = ['Fmaj7', 'Em7', 'Dm7', 'Cmaj7', 'Fmaj7', 'Em7', 'Dm7', 'G7']
    mel = [['A5', 'C6', 'E6'], ['G5', 'B5', 'D6'], ['F5', 'A5', 'C6'], ['E5', 'G5', 'B5']]
    for b in range(bars):
        c = prog[b % len(prog)]; t = b * 3
        s.note(1, t, 0.4, bass(c, 2), 84); s.chord(1, t + 1, 0.35, CH[c][1:3], 52); s.chord(1, t + 2, 0.35, CH[c][1:3], 52)
        s.chord(0, t + 1, 1.8, CH[c], 42)
        if b >= 4: s.chord(2, t, 3.05, [bass(c, 3)] + CH[c][:3], 38 + min(40, (b - 4) * 2))
        m = mel[b % 4]; s.note(0, t, 1.0, up(m[0], 0), 60); s.note(0, t + 1, 1.0, up(m[1], 0), 56); s.note(0, t + 2, 1.0, up(m[2], 0), 56)
        if b % 4 == 3: s.note(3, t + 2.5, 1, up(m[2], 12), 40)
    s.chord(0, bars * 3, 6, ['F2', 'C3', 'A3', 'C4', 'E4', 'A4'], 58); s.chord(2, bars * 3, 6, ['F3', 'A3', 'C4'], 50)
    return s

def sting(kind):
    s = Song(120); s.inst(0, PIZZ, 110, 64, 30); s.inst(1, PIANO, 90, 64, 40); s.inst(2, STRINGS, 90, 64, 60)
    if kind == 'yank': [s.note(0, k * 0.18, 0.2, p, 96) for k, p in enumerate(['C5', 'G4', 'E4', 'C4', 'G3', 'C3'])]; s.chord(1, 1.2, 1, ['C2', 'G2', 'C3'], 100)
    if kind == 'boom': s.chord(1, 0, 2, ['D2', 'A2', 'D3', 'F3'], 110); s.chord(2, 0, 2, ['D3', 'F3', 'A3'], 90)
    if kind == 'brandon': [s.note(0, k * 0.5, 0.4, p, 90) for k, p in enumerate(['E2', 'F2', 'E2', 'Bb1'])]
    if kind == 'title': s.chord(1, 0, 3, ['A2', 'E3', 'A3', 'C4', 'E4'], 70); [s.note(0, 0.5 + k * 0.25, 0.25, p, 70) for k, p in enumerate(['E5', 'C5', 'A4', 'B4', 'C5'])]
    return s

if __name__ == '__main__':
    school = [('E5', 0), ('C5', 0.5), ('D5', 1), ('E5', 1.5), ('G5', 2.5), ('E5', 3)]
    sneaky = [('A4', 0), ('C5', 0.75), ('B4', 1.5), ('Bb4', 2.25), ('A4', 3)]
    groove = [('G5', 0), ('E5', 0.5), ('G5', 1), ('A5', 1.5), ('G5', 2.5), ('E5', 3), ('D5', 3.5)]
    ninaMel = [[('E5', 0, 1.5), ('G5', 1.5, 0.5), ('A5', 2, 2)], [('G5', 0, 1), ('E5', 1, 1), ('D5', 2, 2)], [('C5', 0, 1.5), ('D5', 1.5, 0.5), ('E5', 2, 2)], [('D5', 0, 4)]]
    sadMel = [[('E5', 0, 2), ('D5', 2, 1), ('C5', 3, 1)], [('B4', 0, 3), ('A4', 3, 1)], [('C5', 0, 2), ('E5', 2, 2)], [('D5', 0, 4)]]
    cues = [
        ('T_title', sting('title')),
        ('M_school', pizz_bed(104, ['C', 'Am', 'F', 'G'], school, 24)),
        ('M_yank', sting('yank')),
        ('M_dinner', pizz_bed(116, ['F', 'C', 'Dm', 'G'], [('C5', 0), ('F5', 0.5), ('A5', 1), ('G5', 2), ('F5', 2.5), ('E5', 3)], 20, sparse=False)),
        ('M_tether', piano_bed(80, ['Am', 'F', 'C', 'G'], 12, cel=True)),
        ('M_lullaby', piano_bed(66, ['Fmaj7', 'Em7', 'Dm7', 'Cmaj7'], 10, cel=True, vel=40)),
        ('M_detective', pizz_bed(96, ['Am', 'Dm', 'E', 'Am'], sneaky, 22, glock=False)),
        ('M_heart', piano_bed(70, ['F', 'C', 'Am', 'G'], 12, mel=sadMel, strings=True, vel=44)),
        ('M_deal', pizz_bed(112, ['C', 'G', 'Am', 'F'], school, 14)),
        ('M_montage', pizz_bed(124, ['C', 'F', 'G', 'C', 'Am', 'F', 'G', 'G'], groove, 26)),
        ('M_monday', pizz_bed(108, ['G', 'Em', 'C', 'D'], groove, 28)),
        ('M_nina', piano_bed(84, ['C', 'Am', 'F', 'G'], 14, mel=ninaMel, cel=True)),
        ('M_franklin', minuet(14)),
        ('M_art', piano_bed(92, ['F', 'C', 'G', 'Am'], 20, mel=ninaMel, cel=True)),
        ('M_week', piano_bed(76, ['Fmaj7', 'Em7', 'Dm7', 'G7'], 10, cel=True, strings=True)),
        ('M_brandon', sting('brandon')),
        ('M_rally', pizz_bed(100, ['Dm', 'Am', 'E', 'Am'], sneaky, 26, glock=False, piano_hm=False)),
        ('M_boom', sting('boom')),
        ('M_eulogy', piano_bed(68, ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C'], 18, mel=sadMel, strings=True, vel=46)),
        ('M_viral', pizz_bed(126, ['C', 'G', 'Am', 'F'], groove, 12)),
        ('M_walk', piano_bed(84, ['C', 'Em', 'F', 'G'], 12, mel=ninaMel)),
        ('M_storm', pizz_bed(132, ['Am', 'E', 'Am', 'E'], [('A4', 0), ('B4', 0.5), ('C5', 1), ('D5', 1.5), ('E5', 2)], 6, glock=False)),
        ('M_sad', piano_bed(64, ['Am', 'F', 'C', 'G'], 16, mel=sadMel, strings=True, vel=42)),
        ('M_fade', piano_bed(58, ['Dm', 'Bb', 'F', 'C'], 10, strings=True, vel=38)),
        ('M_letter', piano_bed(70, ['Fmaj7', 'C', 'Dm7', 'Bb'], 18, cel=True, mel=sadMel, vel=42)),
        ('M_waltz', waltz(52)),
        ('M_end', piano_bed(72, ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'C'], 16, mel=ninaMel, cel=True, strings=True)),
    ]
    for name, song in cues: CM.render(name, song)
