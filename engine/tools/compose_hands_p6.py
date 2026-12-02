"""Original cues for "2 AM Hands" part 6: the ambush and the villain turn.
  S_morning : light morning pizz + glock (the door swings open)
  T_villain : comic villain theme - low bassoon chromatic crawl, pizz minor, timpani, celesta 'evil sparkle'; D minor 88 bpm
  U_sting   : the 'not just her face' sting - timpani roll + bassoon low D + celesta tritone"""
from compose_music import Song, render, PIANO, PIZZ, GLOCK, CELESTA, CONTRABASS, STRINGS
BASSOON, TIMP = 70, 47
DR = 9
def cue_morning(bars=3):
    s = Song(104); s.inst(0, PIZZ, 96, 54, 40); s.inst(1, GLOCK, 66, 70, 70)
    for b in range(bars):
        base = b * 4
        for e, p in enumerate(['C4', 'E4', 'G4', 'E4', 'F4', 'A4', 'G4', 'E4']): s.note(0, base + e * 0.5, 0.2, p, 62)
        s.note(1, base, 0.8, ['E6', 'G6', 'C7'][b % 3], 46)
    return s
def cue_villain(bars=14):
    s = Song(88); s.inst(0, BASSOON, 96, 64, 40); s.inst(1, PIZZ, 100, 54, 40); s.inst(2, TIMP, 90, 64, 40); s.inst(3, CELESTA, 70, 80, 80); s.inst(4, STRINGS, 50, 64, 80)
    crawl = ['D2', 'E2', 'F2', 'F#2', 'G2', 'G#2', 'A2', 'A#2']
    for b in range(bars):
        base = b * 4
        for e in range(4): s.note(0, base + e, 0.8, crawl[(b * 2 + e) % 8], 70)
        s.note(1, base + 0.5, 0.2, 'D3', 70); s.note(1, base + 2.5, 0.2, 'A2', 66)
        if b % 2 == 0: s.note(2, base, 0.4, 'D2', 84)
        if b % 4 == 3: s.note(3, base + 3, 0.6, 'G#5', 48); s.note(3, base + 3.5, 0.8, 'D6', 44)
        s.chord(4, base, 3.9, ['D3', 'F3'], 26 + min(30, b * 3))
    return s
def cue_sting():
    s = Song(80); s.inst(0, TIMP, 110, 64, 40); s.inst(1, BASSOON, 100, 64, 40); s.inst(2, CELESTA, 84, 80, 80)
    for i in range(10): s.note(0, i * 0.12, 0.12, 'D2', 60 + i * 5)
    s.note(1, 1.2, 2.4, 'D2', 100); s.note(2, 1.2, 1.2, 'G#5', 70); s.note(2, 1.5, 1.6, 'D6', 66)
    return s
if __name__ == '__main__':
    render('S_morning', cue_morning(3)); render('T_villain', cue_villain(14)); render('U_sting', cue_sting())
