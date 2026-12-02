"""Original cues for s83 Part 5 (2026-11-29): the honeymoon montage, the lecture hall, the pigeon. FluidSynth + GeneralUser GS.
usage: python tools/compose_yandere_p5.py <episode_dir>
  A_amazing : bright, bouncy, in-love pizz + glockenspiel + soft strings (G major 116 bpm) - jokes, hand-holding, the crowd parting
  B_lecture : polite chamber noodle (bassoon + pizz, 92 bpm) that gets slowly creepier - the accounting class
  C_stare   : the stare - low held strings + a slow music-box line, tense (for "without blinking" / thirty students turn)
  D_lunch   : cheerful outdoor lunch pizz (C major 108) - cut dead when Mia stands
  E_standoff: western standoff in miniature - a lone whistle-ish ocarina note + low pizz pulses (slow) for Mia vs the pigeon
  F_button  : tiny comic button for "has not been seen since" (bassoon descending + pizz)
"""
import sys
from compose_music import Song, render, PIANO, PIZZ, GLOCK, CELESTA, CONTRABASS, STRINGS
MUSICBOX, BASSOON, OCARINA = 10, 70, 79

def cue_amazing(bars=10):
    s = Song(116); s.inst(0, PIZZ, 98, 54, 40); s.inst(1, CONTRABASS, 88, 64, 30); s.inst(2, GLOCK, 74, 76, 70); s.inst(3, STRINGS, 52, 64, 90)
    prog = [('G1', ['G2', 'B2', 'D3']), ('E1', ['E2', 'G2', 'B2']), ('C2', ['C3', 'E3', 'G3']), ('D2', ['D3', 'F#3', 'A3'])]
    hook = ['B5', 'D6', 'G6', 'D6', 'E6', 'D6', 'B5', 'A5']
    for b in range(bars):
        base = b * 4; bass, ch = prog[b % 4]
        s.note(1, base, 0.45, bass, 88); s.note(1, base + 2, 0.45, bass, 78)
        for e in range(8):
            if e % 2 == 1: s.note(0, base + e * 0.5, 0.2, ch[(e // 2) % 3], 66)
        if b % 2 == 0:
            for i, p in enumerate(hook): s.note(2, base + i * 0.5, 0.35, p, 56 if i % 2 else 66)
        s.chord(3, base, 3.9, [ch[0], ch[2]], 30)
    return s

def cue_lecture(bars=9):
    s = Song(92); s.inst(0, BASSOON, 86, 64, 50); s.inst(1, PIZZ, 92, 54, 40); s.inst(2, CELESTA, 56, 72, 90)
    line = ['F3', 'A3', 'G3', 'C4', 'Bb3', 'A3', 'G3', 'E3']
    for b in range(bars):
        base = b * 4; creep = b >= 5
        s.note(1, base, 0.2, ['F2', 'D2', 'Bb1', 'C2'][b % 4], 76); s.note(1, base + 2, 0.2, ['C3', 'A2', 'F2', 'G2'][b % 4], 62)
        for i in range(4): s.note(0, base + i, 0.8, line[(b * 4 + i) % 8].replace('E3', 'Eb3') if creep else line[(b * 4 + i) % 8], 60)
        if creep: s.note(2, base + 0.5, 3, 'Gb5', 34)
    return s

def cue_stare(bars=5):
    s = Song(56); s.inst(0, STRINGS, 50, 66, 110); s.inst(1, MUSICBOX, 64, 72, 100); s.inst(2, CONTRABASS, 70, 64, 40)
    for b in range(bars):
        base = b * 4
        s.chord(0, base, 3.95, ['D3', 'F3', 'Ab3'], 40 + b * 4); s.note(2, base, 2, 'D1', 60)
        for i, p in enumerate(['F5', 'E5', 'D5', 'Ab4']): s.note(1, base + i, 0.9, p, 46)
    return s

def cue_lunch(bars=6):
    s = Song(108); s.inst(0, PIZZ, 96, 54, 40); s.inst(1, CONTRABASS, 86, 64, 30); s.inst(2, CELESTA, 64, 72, 90)
    for b in range(bars):
        base = b * 4; root, ch = [('C2', ['C3', 'E3', 'G3']), ('A1', ['A2', 'C3', 'E3']), ('F1', ['F2', 'A2', 'C3']), ('G1', ['G2', 'B2', 'D3'])][b % 4]
        s.note(1, base, 0.4, root, 84)
        for e in [0.5, 1.5, 2, 3]: s.note(0, base + e, 0.18, ch[int(e * 2) % 3], 62)
        if b % 2 == 1: s.note(2, base + 1, 1.5, ['E5', 'C5'][b % 4 // 2], 48)
    return s

def cue_standoff(bars=4):
    s = Song(64); s.inst(0, OCARINA, 80, 70, 100); s.inst(1, PIZZ, 90, 54, 40); s.inst(2, STRINGS, 40, 64, 110)
    for b in range(bars):
        base = b * 4
        s.note(1, base, 0.3, 'A1', 78); s.note(1, base + 2, 0.3, 'E2', 60)
        s.chord(2, base, 3.9, ['A2', 'E3'], 30 + b * 6)
        if b % 2 == 0: s.note(0, base + 0.5, 2.4, 'E5', 58)
        else: s.note(0, base + 0.5, 0.6, 'D5', 54); s.note(0, base + 1.2, 2.2, 'A4', 52)
    return s

def cue_button(bars=2):
    s = Song(96); s.inst(0, BASSOON, 90, 64, 50); s.inst(1, PIZZ, 96, 54, 40)
    for i, p in enumerate(['A3', 'G3', 'F3', 'E3']): s.note(0, i * 0.75, 0.6, p, 70)
    s.note(0, 3.2, 1.6, 'A2', 76); s.note(1, 3.2, 0.25, 'A2', 90); s.note(1, 3.2, 0.25, 'E3', 80)
    return s

if __name__ == '__main__':
    render('A_amazing', cue_amazing(10)); render('B_lecture', cue_lecture(9)); render('C_stare', cue_stare(5))
    render('D_lunch', cue_lunch(6)); render('E_standoff', cue_standoff(4)); render('F_button', cue_button(2))
