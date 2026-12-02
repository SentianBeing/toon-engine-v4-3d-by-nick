"""Original cues for s83 Part 3 (2026-11-29): the wish, 2:14 AM, the morning. FluidSynth + GeneralUser GS.
usage: python tools/compose_yandere_p3.py <episode_dir>
  A_lonely  : soft lonely piano under the lamp (68 bpm, A minor) - laughing at himself, left on read, the wish
  B_jingle  : the far-away ice-cream-truck music box (celesta + music box, bright C major, played slow + small)
  C_2am     : 2 AM - low drone, sparse celesta, high glassy strings (eerie, 50 bpm)
  D_window  : the lawn - pulsing low strings + a slow descending music-box line (creepy lullaby)
  E_morning : bright cheerful pizzicato breakfast (112 bpm, F major) ... with a sour wrong-note button on "two and six"
"""
import sys
from compose_music import Song, render, PIANO, PIZZ, GLOCK, CELESTA, CONTRABASS, STRINGS
MUSICBOX, BASSOON = 10, 70

def cue_lonely(bars=10):
    s = Song(68); s.inst(0, PIANO, 84, 60, 90); s.inst(1, STRINGS, 44, 66, 100)
    prog = [['A2', 'E3', 'C4'], ['F2', 'C3', 'A3'], ['C3', 'G3', 'E4'], ['G2', 'D3', 'B3']]
    mel = ['E5', 'D5', 'C5', 'B4', 'C5', 'A4', 'B4', 'G4']
    for b in range(bars):
        base = b * 4; ch = prog[b % 4]
        for i in range(4): s.note(0, base + i, 0.9, ch[i % 3], 44)
        s.note(0, base + 0.5, 1.4, mel[b % 8], 56); s.note(0, base + 2.5, 1.3, mel[(b + 3) % 8], 48)
        s.chord(1, base, 3.95, ch[:2], 30)
    return s

def cue_jingle():
    s = Song(96); s.inst(0, MUSICBOX, 80, 64, 120); s.inst(1, CELESTA, 70, 70, 120)
    line = ['C6', 'E6', 'G6', 'E6', 'F6', 'D6', 'B5', 'G5', 'C6', 'E6', 'G6', 'C7']
    for i, p in enumerate(line): s.note(0, i * 0.5, 0.45, p, 64); s.note(1, i * 0.5, 0.4, p.replace('6', '5').replace('7', '6'), 40)
    return s

def cue_2am(bars=7):
    s = Song(50); s.inst(0, CONTRABASS, 70, 64, 80); s.inst(1, CELESTA, 72, 76, 120); s.inst(2, STRINGS, 36, 64, 120)
    notes = ['B5', 'F6', 'E6', 'C6', 'B5', 'A#5', 'B5']
    for b in range(bars):
        base = b * 4; s.note(0, base, 3.95, 'B0', 56); s.chord(2, base, 3.95, ['B4', 'C5'], 22)
        s.note(1, base + 1, 1.6, notes[b % 7], 48)
    return s

def cue_window(bars=4):
    s = Song(60); s.inst(0, STRINGS, 64, 64, 110); s.inst(1, MUSICBOX, 74, 70, 120); s.inst(2, CONTRABASS, 70, 64, 80)
    line = ['E6', 'D6', 'C6', 'B5', 'A5', 'G#5', 'A5', 'E5']
    for b in range(bars):
        base = b * 4
        for k in range(4): s.chord(0, base + k, 0.9, ['A2', 'E3'], 34 + 6 * (k % 2))
        s.note(2, base, 3.9, 'A0', 60)
        for i in range(2): s.note(1, base + i * 2, 1.8, line[(b * 2 + i) % 8], 56)
    return s

def cue_morning(bars=6):
    s = Song(112); s.inst(0, PIZZ, 98, 54, 40); s.inst(1, GLOCK, 76, 76, 70); s.inst(2, BASSOON, 80, 66, 50); s.inst(3, CONTRABASS, 86, 64, 30)
    prog = [('F1', ['F3', 'A3', 'C4']), ('D2', ['D3', 'F3', 'A3']), ('Bb1', ['Bb2', 'D3', 'F3']), ('C2', ['C3', 'E3', 'G3'])]
    hook = ['A5', 'C6', 'F6', 'C6', 'D6', 'C6', 'A5', 'G5']
    for b in range(bars):
        base = b * 4; root, ch = prog[b % 4]
        s.note(3, base, 0.5, root, 80); s.note(3, base + 2, 0.5, root, 70)
        for e in range(8):
            if e % 2: s.note(0, base + e * 0.5, 0.2, ch[(e // 2) % 3], 66)
        if b % 2 == 0:
            for i, p in enumerate(hook): s.note(1, base + i * 0.5, 0.3, p, 60)
    s.chord(2, bars * 4, 1.6, ['F#2', 'C3'], 92); s.chord(0, bars * 4, 0.3, ['F#3', 'C4', 'Eb4'], 90)   # the sour button
    return s

if __name__ == '__main__':
    render('A_lonely', cue_lonely(10)); render('B_jingle', cue_jingle()); render('C_2am', cue_2am(7))
    render('D_window', cue_window(4)); render('E_morning', cue_morning(10))
