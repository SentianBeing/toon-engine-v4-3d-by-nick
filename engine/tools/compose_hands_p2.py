"""Original cues for "2 AM Hands" part 2 (the birthday wish -> the one-way curse). Same palette as the hook / part 1.
usage: python tools/compose_hands_p2.py <episode_dir>
  K_wish    : music-box waltz (celesta + harp-like piano + soft pizz), F major 3/4 ~100 bpm; swells into a shimmer on the wish
  L_mishaps : bouncy comic pizz/bassoon march, Bb major 126 bpm; written in 2-bar cells so the mix can drop it on each pain hit
  M_deal    : sparse sad-funny piano + celesta, D minor 80 bpm (the one-way deal, the fork)
  N_sad     : the button - bassoon "wah-wah" descending + a single pizz (the saddest superpower)"""
import sys
from compose_music import Song, render, PIANO, PIZZ, GLOCK, CELESTA, CONTRABASS, STRINGS
BASSOON, HARP = 70, 46
DR = 9

def cue_wish(bars=12):
    s = Song(100); s.inst(0, CELESTA, 88, 70, 80); s.inst(1, HARP, 80, 54, 70); s.inst(2, PIZZ, 90, 64, 40); s.inst(3, STRINGS, 50, 64, 90)
    prog = [('F2', ['F3', 'A3', 'C4']), ('C2', ['E3', 'G3', 'C4']), ('D2', ['D3', 'F3', 'A3']), ('Bb1', ['D3', 'F3', 'Bb3'])]
    mel = ['C5', 'A4', 'C5', 'F5', 'E5', 'C5', 'D5', 'F5', 'A5', 'G5', 'F5', 'E5']
    for b in range(bars):
        base = b * 3; bass, ch = prog[b % 4]
        s.note(2, base, 0.4, bass, 70); s.chord(1, base + 1, 0.5, ch, 46); s.chord(1, base + 2, 0.5, ch, 42)
        s.note(0, base, 0.9, mel[b % 12], 58); s.note(0, base + 1.5, 0.5, mel[(b + 5) % 12], 44)
        if b >= 4: s.chord(3, base, 2.9, [ch[0], ch[2]], 26 + b * 3)            # strings swell under the wish
    for i, p in enumerate(['C6', 'E6', 'G6', 'C7', 'G6', 'E6', 'C6']): s.note(0, bars * 3 + i * 0.25, 0.8, p, 50)   # the shimmer
    return s

def cue_mishaps(bars=16):
    s = Song(126); s.inst(0, PIZZ, 104, 54, 40); s.inst(1, BASSOON, 90, 74, 40); s.inst(2, CONTRABASS, 92, 64, 30); s.inst(3, GLOCK, 66, 60, 60)
    prog = [('Bb1', ['Bb2', 'D3', 'F3']), ('F1', ['A2', 'C3', 'F3']), ('G1', ['G2', 'Bb2', 'D3']), ('Eb2', ['Eb3', 'G3', 'Bb3'])]
    tune = [('F3', 0.5), ('Bb3', 0.5), ('D4', 0.5), ('Bb3', 0.5), ('C4', 1.0), ('A3', 1.0)]
    for b in range(bars):
        base = b * 4; bass, ch = prog[b % 4]
        for q in (0, 2): s.note(2, base + q, 0.4, bass, 86)
        for q in (1, 3): s.chord(0, base + q, 0.15, ch, 64)
        if b % 2 == 0:
            tt = 0
            for p, d in tune: s.note(1, base + tt, d * 0.85, p, 72); tt += d
        if b % 4 == 3: s.note(3, base + 3.5, 0.4, 'F6', 50)
        for e in range(4): s.note(DR, base + e, 0.05, 42, 26)
    return s

def cue_deal(bars=10):
    s = Song(80); s.inst(0, PIANO, 84, 64, 60); s.inst(1, CELESTA, 70, 76, 80); s.inst(2, PIZZ, 90, 54, 40)
    prog = [('D3', ['F3', 'A3']), ('Bb2', ['D3', 'F3']), ('G2', ['Bb2', 'D3']), ('A2', ['C#3', 'E3'])]
    for b in range(bars):
        base = b * 4; root, ch = prog[b % 4]
        s.note(0, base, 1.8, root, 52); s.chord(0, base + 1, 0.8, ch, 40); s.chord(0, base + 3, 0.8, ch, 36)
        if b % 2 == 1: s.note(1, base + 2, 1.5, ['A5', 'F5', 'D5', 'E5'][b // 2 % 4], 40)
        if b >= 4: s.note(2, base + 0.5, 0.2, root, 54); s.note(2, base + 2.5, 0.2, ch[1], 48)
    return s

def cue_sad():
    s = Song(84); s.inst(0, BASSOON, 96, 64, 40); s.inst(1, PIZZ, 100, 64, 30)
    for i, (p, d) in enumerate([('G3', 0.9), ('F#3', 0.9), ('F3', 0.9), ('E3', 2.2)]):
        s.note(0, i * 0.95, d, p, 82)
    s.note(1, 4.2, 0.2, 'A2', 96)
    return s

if __name__ == '__main__':
    render('K_wish', cue_wish(12)); render('L_mishaps', cue_mishaps(18)); render('M_deal', cue_deal(10)); render('N_sad', cue_sad())
