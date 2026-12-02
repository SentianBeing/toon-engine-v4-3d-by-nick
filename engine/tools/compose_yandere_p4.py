"""Original cues for s83 Part 4 (2026-11-29): the cafeteria takeover + the gossip page. FluidSynth + GeneralUser GS.
usage: python tools/compose_yandere_p4.py <episode_dir>
  A_lunch   : Mia walks in - her strut theme, but slower + a celesta line on top (sweet... a little too sweet), C major 104 bpm
  B_feed    : the pancakes / "Open." - a music-box waltz in 3/4, F major, tiny and cute with one sour note per phrase
  C_brad    : Brad's cocky bassoon strut (pizz + bassoon, 100 bpm) - cut dead on the BONK
  D_kiss    : the kiss - a glockenspiel + strings swell that hangs on the frozen cafeteria
  E_theo    : Theo processing - deadpan bassoon + pizz, tiny button
  F_night   : the gossip page at night - lo-fi soft piano + celesta, 80 bpm
"""
import sys
from compose_music import Song, render, PIANO, PIZZ, GLOCK, CELESTA, CONTRABASS, STRINGS
MUSICBOX, BASSOON = 10, 70

def cue_lunch(bars=6):
    s = Song(104); s.inst(0, PIZZ, 98, 54, 40); s.inst(1, CONTRABASS, 90, 64, 30); s.inst(2, GLOCK, 70, 76, 70); s.inst(3, CELESTA, 64, 72, 90)
    prog = [('C2', ['C3', 'E3', 'G3']), ('A1', ['A2', 'C3', 'E3']), ('F1', ['F2', 'A2', 'C3']), ('G1', ['G2', 'B2', 'D3'])]
    hook = ['E5', 'G5', 'C6', 'G5', 'A5', 'G5', 'E5', 'D5']
    for b in range(bars):
        base = b * 4; bass, ch = prog[b % 4]
        s.note(1, base, 0.45, bass, 90); s.note(1, base + 2, 0.45, bass, 78)
        for e in range(8):
            if e % 2 == 1: s.note(0, base + e * 0.5, 0.2, ch[(e // 2) % 3], 66)
        if b % 2 == 0:
            for i, p in enumerate(hook): s.note(2, base + i * 0.5, 0.35, p, 58 if i % 2 else 66)
        else: s.note(3, base, 3.5, ['B5', 'C6'][b // 2 % 2], 44)
    return s

def cue_feed(bars=12):
    s = Song(132); s.inst(0, MUSICBOX, 80, 70, 100); s.inst(1, CELESTA, 60, 66, 100); s.inst(2, PIZZ, 76, 54, 40)
    mel = ['A5', 'C6', 'A5', 'F5', 'G5', 'A5', 'Bb5', 'A5', 'G5', 'F5', 'E5', 'F5']
    for b in range(bars):
        base = b * 3; root = ['F2', 'C2', 'Bb1', 'C2'][b % 4]
        s.note(2, base, 0.3, root, 70); s.note(2, base + 1, 0.2, root.replace('2', '3').replace('1', '2'), 50); s.note(2, base + 2, 0.2, root.replace('2', '3').replace('1', '2'), 50)
        p = mel[(b * 3) % 12]; sour = b % 4 == 3
        s.note(0, base, 0.9, p, 62); s.note(0, base + 1, 0.9, mel[(b * 3 + 1) % 12], 54); s.note(0, base + 2, 0.9, 'Ab5' if sour else mel[(b * 3 + 2) % 12], 58 if sour else 52)
        if b % 2 == 0: s.note(1, base, 2.8, p.replace('5', '6'), 26)
    return s

def cue_brad(bars=6):
    s = Song(100); s.inst(0, BASSOON, 94, 64, 50); s.inst(1, PIZZ, 96, 54, 40); s.inst(2, CONTRABASS, 86, 64, 30)
    line = ['G2', 'Bb2', 'C3', 'D3', 'F3', 'D3', 'C3', 'Bb2']
    for b in range(bars):
        base = b * 4
        s.note(2, base, 0.4, 'G1', 86); s.note(2, base + 2, 0.4, 'D2', 76)
        for i in range(4): s.note(0, base + i, 0.38, line[(b * 4 + i) % 8], 72 if i % 2 == 0 else 62)
        for e in [0.5, 1.5, 2.5, 3.5]: s.note(1, base + e, 0.15, 'D3', 52)
    return s

def cue_kiss(bars=3):
    s = Song(72); s.inst(0, GLOCK, 80, 76, 80); s.inst(1, STRINGS, 60, 66, 110); s.inst(2, CELESTA, 66, 70, 100)
    for b in range(bars):
        base = b * 4
        s.chord(1, base, 3.95, ['F3', 'A3', 'C4', 'E4'] if b % 2 == 0 else ['D3', 'F3', 'A3', 'C4'], 36 + b * 10)
        for i, p in enumerate(['C6', 'E6', 'A6', 'G6']): s.note(0, base + i, 0.8, p, 52 + b * 6)
        s.note(2, base + 0.5, 3, 'F5', 40)
    s.chord(1, bars * 4, 6, ['F3', 'A3', 'C4', 'E4'], 60)   # hangs on the freeze
    return s

def cue_theo(bars=5):
    s = Song(92); s.inst(0, BASSOON, 90, 64, 50); s.inst(1, PIZZ, 92, 54, 40)
    line = ['D3', 'C3', 'A2', 'C3', 'D3', 'F3', 'E3', 'D3']
    for b in range(bars):
        base = b * 4
        for i in [0, 1.5, 2, 3]: s.note(0, base + i, 0.45, line[int(b * 4 + i) % 8], 66)
        s.note(1, base, 0.2, 'D2', 76); s.note(1, base + 2, 0.2, 'A1', 70)
    s.note(1, bars * 4, 0.25, 'D3', 90); s.note(0, bars * 4, 0.7, 'D2', 84)
    return s

def cue_night(bars=6):
    s = Song(80); s.inst(0, PIANO, 80, 60, 90); s.inst(1, CELESTA, 60, 70, 100); s.inst(2, STRINGS, 40, 64, 110)
    prog = [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['F3', 'C4', 'A4'], ['C3', 'G3', 'E4']]
    for b in range(bars):
        base = b * 4; ch = prog[b % 4]
        for i in range(4): s.note(0, base + i, 0.9, ch[i % 3], 46)
        s.note(1, base + 1.5, 1.2, ['A5', 'F5', 'C6', 'G5'][b % 4], 44); s.chord(2, base, 3.9, ch[:2], 28)
    return s

if __name__ == '__main__':
    render('A_lunch', cue_lunch(6)); render('B_feed', cue_feed(14)); render('C_brad', cue_brad(6))
    render('D_kiss', cue_kiss(3)); render('E_theo', cue_theo(5)); render('F_night', cue_night(5))
