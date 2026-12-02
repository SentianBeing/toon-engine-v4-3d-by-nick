"""Original cues for the s83 "Yandere Crush" hook (2026-11-28): creepy-sweet horror in the episode palette
(celesta / glockenspiel music box, piano, soft strings, contrabass, timpani heartbeat). FluidSynth + GeneralUser GS.
usage: python tools/compose_yandere.py <episode_dir>
  A_lullaby  : 3 AM - a slow broken music-box lullaby (celesta + glock), A minor, over a low string drone
  B_stare    : the reveal / stare - sub drone + tremolo cluster + slow timpani heartbeat, getting closer
  C_waltz    : Mia's sweet-creepy waltz (3/4): celesta melody that keeps slipping to a wrong note, pizz bass
  D_after    : "So how did your crush..." - piano + strings, the lullaby theme in the low register, ends on a held question
"""
import sys
from compose_music import Song, render, PIANO, PIZZ, GLOCK, CELESTA, CONTRABASS, STRINGS
TREM, TIMP = 44, 47
MUSICBOX = 10

LULL = ['E5', 'C5', 'A4', 'B4', 'C5', 'B4', 'G#4', 'E4', 'A4', 'C5', 'E5', 'D5', 'C5', 'B4', 'A4', None]   # lullaby theme (A minor, raised 7th)

def cue_lullaby(bars=8):
    s = Song(66); s.inst(0, MUSICBOX, 92, 64, 90); s.inst(1, CELESTA, 70, 70, 90); s.inst(2, STRINGS, 50, 64, 100); s.inst(3, CONTRABASS, 80, 64, 60)
    for b in range(bars):
        base = b * 4
        for i in range(4):
            p = LULL[(b * 4 + i) % 16]
            if p and not (b == 5 and i == 2): s.note(0, base + i + (0.06 if i == 3 else 0), 0.9, p, 70 - (b > 5) * 14)   # a skipped note + a late note: the box is broken
        if b % 2: s.note(1, base + 2, 1.8, 'A5' if b % 4 == 1 else 'G#5', 40)
        s.chord(2, base, 3.95, ['A2', 'E3'] if b % 4 < 2 else ['F2', 'C3'], 34 + b * 2)
        s.note(3, base, 3.9, 'A1' if b % 4 < 2 else 'F1', 50)
    return s

def cue_stare(bars=8):
    s = Song(60); s.inst(0, STRINGS, 64, 64, 100); s.inst(1, TREM, 60, 64, 90); s.inst(2, TIMP, 96, 64, 50); s.inst(3, CONTRABASS, 90, 64, 50)
    for b in range(bars):
        base = b * 4; k = b / bars
        s.note(3, base, 3.95, 'A1', 60 + int(30 * k))
        s.chord(0, base, 3.95, ['A2', 'Bb2'] if b % 2 else ['A2', 'E3'], 30 + int(36 * k))                # semitone rub = dread
        s.chord(1, base, 3.95, ['E5', 'F5'], 18 + int(50 * k))
        for q in (0, 0.42): s.note(2, base + q, 0.3, 'A1', 64 + int(40 * k) - (18 if q else 0))         # slow heartbeat
        if k > 0.5:
            for q in (2, 2.42): s.note(2, base + q, 0.3, 'A1', 60 + int(40 * k) - (18 if q > 2 else 0))
    return s

def cue_waltz(bars=16):
    s = Song(132); s.inst(0, CELESTA, 88, 64, 80); s.inst(1, PIZZ, 86, 54, 40); s.inst(2, GLOCK, 60, 74, 90); s.inst(3, STRINGS, 44, 64, 100)
    mel = ['A4', 'C5', 'E5', 'E5', 'D5', 'C5', 'B4', 'C5', 'D5', 'C5', 'B4', 'A4', 'G#4', 'A4', 'B4', 'E4']
    for b in range(bars):
        base = b * 3
        bass = ['A2', 'E2', 'D2', 'E2'][b % 4]
        s.note(1, base, 0.4, bass, 72)
        for q in (1, 2): s.chord(1, base + q, 0.3, [{'A2': 'C3', 'E2': 'B2', 'D2': 'F3'}[bass], {'A2': 'E3', 'E2': 'G#3', 'D2': 'A3'}[bass]], 52)
        p = mel[b % 16]; wrong = b in (6, 13)
        s.note(0, base, 1.9, p, 66)
        if wrong: s.note(0, base + 2, 0.9, 'Bb4' if p != 'Bb4' else 'Eb5', 58)                               # the note that's slightly wrong
        else: s.note(0, base + 2, 0.9, mel[(b + 1) % 16], 50)
        if b % 4 == 3: s.note(2, base + 1, 1.5, 'E6', 40)
        if b % 4 == 0: s.chord(3, base, 11.8, ['A3', 'E4'], 26)
    return s

def cue_after(bars=6):
    s = Song(72); s.inst(0, PIANO, 84, 60, 80); s.inst(1, STRINGS, 56, 66, 100); s.inst(2, CELESTA, 70, 72, 90)
    for b in range(bars):
        base = b * 4
        for i in range(4):
            p = LULL[(b * 4 + i) % 16]
            if p: s.note(0, base + i, 0.95, p.replace('5', '4').replace('4', '3', 0) if False else p[:-1] + str(int(p[-1]) - 1), 58)
        s.chord(1, base, 3.95, ['A2', 'C3', 'E3'] if b % 2 == 0 else ['F2', 'A2', 'C3'], 36 + b * 3)
    s.note(2, bars * 4, 3.5, 'B5', 44); s.chord(1, bars * 4, 3.9, ['E2', 'B2', 'G#3'], 50)          # held, unresolved
    return s

if __name__ == '__main__':
    render('A_lullaby', cue_lullaby(8)); render('B_stare', cue_stare(8)); render('C_waltz', cue_waltz(16)); render('D_after', cue_after(6))
