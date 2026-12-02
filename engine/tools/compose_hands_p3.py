"""Original cue for "2 AM Hands" part 3: Q_brad - Tyler's mental picture of Brad. Cheesy hero-workout: pumping pizz
octaves, timpani hits, strings stabs, a glock sparkle. C major 128 bpm. (The night/theory cues reuse the hook's + part 1's.)
usage: python tools/compose_hands_p3.py <episode_dir>"""
from compose_music import Song, render, PIZZ, GLOCK, STRINGS, CONTRABASS
TIMP, BRASS = 47, 61
def cue_brad(bars=6):
    s = Song(128); s.inst(0, PIZZ, 106, 54, 30); s.inst(1, TIMP, 100, 64, 40); s.inst(2, BRASS, 84, 70, 50); s.inst(3, GLOCK, 70, 60, 70); s.inst(4, CONTRABASS, 94, 64, 30)
    prog = [('C2', ['C4', 'E4', 'G4']), ('F2', ['F4', 'A4', 'C5']), ('G2', ['G4', 'B4', 'D5']), ('C2', ['E4', 'G4', 'C5'])]
    for b in range(bars):
        base = b * 4; bass, ch = prog[b % 4]
        for e in range(8): s.note(0, base + e * 0.5, 0.18, bass.replace('2', '3') if e % 2 else bass, 74)
        s.note(4, base, 1.8, bass, 88); s.note(1, base, 0.3, bass, 96); s.note(1, base + 2.5, 0.3, bass, 70)
        s.chord(2, base, 0.35, ch, 78); s.chord(2, base + 1.5, 0.35, ch, 70); s.chord(2, base + 3, 0.8, ch, 84)
        if b % 2 == 1: s.note(3, base + 3.5, 0.5, 'C6', 60)
    return s
if __name__ == '__main__': render('Q_brad', cue_brad(6))
