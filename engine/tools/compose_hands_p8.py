"""Original cues for "2 AM Hands" part 8: the tables turn ("Cute.").
  V_tease : cat-and-mouse teasing - sparse staccato pizzicato in F, a sly chromatic slide every 2 bars, celesta winks; 112 bpm
  W_stroll: the walk-off - bouncy pizz + glockenspiel skipping figure, swung, light and smug; 120 bpm"""
from compose_music import Song, render, PIZZ, GLOCK, CELESTA, CONTRABASS
def cue_tease(bars=10):
    s = Song(112); s.inst(0, PIZZ, 96, 50, 40); s.inst(1, CONTRABASS, 84, 64, 40); s.inst(2, CELESTA, 66, 80, 70)
    fig = [('F4', 0), ('A4', 1), ('C5', 1.5), ('A4', 2.5), ('G#4', 3), ('G4', 3.5)]
    fig2 = [('E4', 0), ('G4', 1), ('C5', 1.5), ('Bb4', 2.5), ('A4', 3), ('Ab4', 3.5)]
    for b in range(bars):
        base = b * 4
        for p, o in (fig if b % 2 == 0 else fig2): s.note(0, base + o, 0.18, p, 64 if o else 72)
        s.note(1, base, 0.3, 'F2' if b % 2 == 0 else 'C2', 70); s.note(1, base + 2, 0.3, 'C3' if b % 2 == 0 else 'G2', 60)
        if b % 2 == 1: s.note(2, base + 3.5, 0.5, 'F6', 44)
    return s
def cue_stroll(bars=6):
    s = Song(120); s.inst(0, PIZZ, 96, 54, 40); s.inst(1, GLOCK, 70, 74, 70); s.inst(2, CONTRABASS, 84, 64, 40)
    skip = ['C5', 'E5', 'G5', 'E5', 'A5', 'G5', 'E5', 'D5']
    for b in range(bars):
        base = b * 4
        for e in range(4):
            s.note(0, base + e, 0.15, skip[(b * 4 + e) % 8], 66); s.note(0, base + e + 0.66, 0.12, skip[(b * 4 + e + 3) % 8], 52)   # swung skip
        s.note(2, base, 0.3, ['C2', 'A1', 'F1', 'G1'][b % 4], 72); s.note(2, base + 2, 0.3, ['G2', 'E2', 'C2', 'D2'][b % 4], 62)
        if b % 2 == 0: s.note(1, base + 3, 0.6, ['E6', 'G6', 'C7'][b // 2 % 3], 46)
    s.note(1, bars * 4, 1.5, 'C7', 50); s.note(0, bars * 4, 0.3, 'C5', 70)
    return s
if __name__ == '__main__':
    render('V_tease', cue_tease(10)); render('W_stroll', cue_stroll(6))
