"""Original cues for s83 Part 1 (2026-11-28) - the 'normal' days before the wish: bright, cheeky, a little awkward.
Same palette as the episode (pizzicato, glockenspiel, celesta, piano, soft strings, bassoon). FluidSynth + GeneralUser GS.
usage: python tools/compose_yandere_p1.py <episode_dir>
  A_popular : Mia's strut - bouncy pizz bass + glockenspiel hook, C major 118 bpm (campus, hallway, cafeteria)
  B_lab     : awkward lab life - pizz + clarinet-ish bassoon noodle, F major 96 bpm (bio lab, texts)
  C_fries   : the fries memory - dreamy celesta + soft strings, slow (the shared fries / the night daydream)
  D_hallway : 'nobody thinks you two have ever spoken' - light comedic pizz, a bit sad, A minor 100 bpm
  E_confess : golden hour - romantic piano + strings swell (cut dead on 'pottery club')
  F_theo    : Theo's sneaky bassoon + pizz button
"""
import sys
from compose_music import Song, render, PIANO, PIZZ, GLOCK, CELESTA, CONTRABASS, STRINGS
BASSOON, CLAR = 70, 71

def cue_popular(bars=10):
    s = Song(118); s.inst(0, PIZZ, 100, 54, 40); s.inst(1, CONTRABASS, 92, 64, 30); s.inst(2, GLOCK, 78, 76, 70); s.inst(3, STRINGS, 50, 64, 80)
    prog = [('C2', ['C3', 'E3', 'G3']), ('A1', ['A2', 'C3', 'E3']), ('F1', ['F2', 'A2', 'C3']), ('G1', ['G2', 'B2', 'D3'])]
    hook = ['E5', 'G5', 'C6', 'G5', 'A5', 'G5', 'E5', 'D5']
    for b in range(bars):
        base = b * 4; bass, ch = prog[b % 4]
        s.note(1, base, 0.45, bass, 92); s.note(1, base + 2, 0.45, bass, 80)
        for e in range(8):
            if e % 2 == 1: s.note(0, base + e * 0.5, 0.2, ch[(e // 2) % 3], 70)
        if b % 2 == 0:
            for i, p in enumerate(hook): s.note(2, base + i * 0.5, 0.35, p, 62 if i % 2 else 72)
        s.chord(3, base, 3.9, [ch[0], ch[2]], 30)
    return s

def cue_lab(bars=8):
    s = Song(96); s.inst(0, PIZZ, 96, 54, 40); s.inst(1, BASSOON, 84, 70, 60); s.inst(2, CONTRABASS, 84, 64, 30)
    noodle = ['F3', 'A3', 'G3', 'C4', 'Bb3', 'A3', 'G3', 'F3']
    for b in range(bars):
        base = b * 4; root = ['F2', 'D2', 'Bb1', 'C2'][b % 4]
        s.note(2, base, 0.5, root, 80)
        for e in range(4): s.note(0, base + e + 0.5, 0.2, ['A3', 'C4', 'F3', 'C4'][e], 60)
        if b % 2 == 1:
            for i in range(4): s.note(1, base + i, 0.8, noodle[(b * 4 + i) % 8], 66)
    return s

def cue_fries(bars=6):
    s = Song(70); s.inst(0, CELESTA, 84, 70, 90); s.inst(1, STRINGS, 60, 64, 100); s.inst(2, GLOCK, 50, 72, 100)
    mel = ['E5', 'G5', 'B5', 'A5', 'G5', 'E5', 'D5', 'E5']
    for b in range(bars):
        base = b * 4
        s.chord(1, base, 3.9, ['C3', 'G3', 'E4'] if b % 2 == 0 else ['A2', 'E3', 'C4'], 44)
        for i in range(4): s.note(0, base + i, 0.9, mel[(b * 4 + i) % 8], 60)
        s.note(2, base + 3.5, 0.4, 'B6', 30)
    return s

def cue_hallway(bars=8):
    s = Song(100); s.inst(0, PIZZ, 96, 54, 40); s.inst(1, CONTRABASS, 88, 64, 30); s.inst(2, CELESTA, 66, 74, 80)
    for b in range(bars):
        base = b * 4; root, ch = [('A1', ['A2', 'C3', 'E3']), ('F1', ['F2', 'A2', 'C3']), ('D2', ['D3', 'F3', 'A3']), ('E1', ['E2', 'G#2', 'B2'])][b % 4]
        s.note(1, base, 0.5, root, 82)
        for e in [0.5, 1.5, 2, 3]: s.note(0, base + e, 0.18, ch[int(e * 2) % 3], 62)
        if b % 2 == 1: s.note(2, base + 1, 1.5, ['E5', 'C5'][b % 4 // 2], 46)
    return s

def cue_confess(bars=6):
    s = Song(76); s.inst(0, PIANO, 86, 60, 80); s.inst(1, STRINGS, 60, 66, 100)
    prog = [['F3', 'A3', 'C4'], ['D3', 'F3', 'A3'], ['Bb2', 'D3', 'F3'], ['C3', 'E3', 'G3']]
    for b in range(bars):
        base = b * 4; ch = prog[b % 4]
        for i in range(4): s.note(0, base + i, 0.9, ch[i % 3] if i < 3 else ch[1].replace('3', '4'), 54 + b * 4)
        s.chord(1, base, 3.95, [c.replace('3', '2') if '3' in c else c for c in ch[:2]] + [ch[2]], 34 + b * 6)
    return s

def cue_theo(bars=4):
    s = Song(104); s.inst(0, BASSOON, 92, 64, 50); s.inst(1, PIZZ, 96, 54, 40)
    line = ['D3', 'F3', 'E3', 'G3', 'F3', 'A3', 'G#3', 'A3']
    for b in range(bars):
        base = b * 4
        for i in range(4): s.note(0, base + i, 0.45, line[(b * 4 + i) % 8], 70)
        s.note(1, base, 0.2, 'D2', 80); s.note(1, base + 2, 0.2, 'A1', 74)
    s.note(1, bars * 4, 0.25, 'D3', 96); s.note(0, bars * 4, 0.6, 'D2', 90)   # button
    return s

if __name__ == '__main__':
    render('A_popular', cue_popular(10)); render('B_lab', cue_lab(8)); render('C_fries', cue_fries(6))
    render('D_hallway', cue_hallway(8)); render('E_confess', cue_confess(6)); render('F_theo', cue_theo(4))
