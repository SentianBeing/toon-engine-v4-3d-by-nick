"""Original cues for s83 Part 2 (2026-11-29): the party, the rain walk, the thrift shop. FluidSynth + GeneralUser GS.
usage: python tools/compose_yandere_p2.py <episode_dir>
  A_party   : house-party pop beat - synth bass, kick/snare/hats, warm pad, a bright pluck hook (118 bpm, A minor)
  B_rain    : sad soft piano + low strings in the rain (70 bpm, D minor)
  C_wish    : cheesy TV-commercial jingle under "ONE WISH WILLOW!" (glock + pizz + brass stabs, C major 150 bpm)
  D_shop    : the thrift shop - low drone, slow music-box notes, a ticking pizz (60 bpm, eerie but cosy)
  E_tiny    : one ominous low note under the tiny print
  F_tax     : the "Plus tax." sting (low piano cluster + celesta glint)
"""
import sys
from compose_music import Song, render, PIANO, PIZZ, GLOCK, CELESTA, CONTRABASS, STRINGS
SYNBASS, PAD, PLUCK, BRASS, MUSICBOX, DRUMS = 38, 89, 84, 61, 10, 9

def cue_party(bars=16):
    s = Song(118); s.inst(0, SYNBASS, 100, 64, 20); s.inst(1, PAD, 60, 64, 80); s.inst(2, PLUCK, 70, 70, 60); s.inst(DRUMS, 0, 100, 64, 20)
    prog = [('A1', ['A3', 'C4', 'E4']), ('F1', ['F3', 'A3', 'C4']), ('C2', ['C4', 'E4', 'G4']), ('G1', ['G3', 'B3', 'D4'])]
    hook = ['E5', 'E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5']
    for b in range(bars):
        base = b * 4; root, ch = prog[b % 4]
        for e in range(8): s.note(0, base + e * 0.5, 0.3, root if e % 2 == 0 else root.replace('1', '2'), 96 if e % 2 == 0 else 74)
        s.chord(1, base, 3.9, ch, 40)
        for k in range(4): s.note(DRUMS, base + k, 0.1, 36, 112)                       # four on the floor
        for k in [1, 3]: s.note(DRUMS, base + k, 0.1, 38, 90)                          # snare / clap
        for e in range(8): s.note(DRUMS, base + e * 0.5 + 0.25 * 0, 0.05, 42, 60 if e % 2 else 40)
        if b % 2 == 1:
            for i, p in enumerate(hook): s.note(2, base + i * 0.5, 0.3, p, 70)
    return s

def cue_rain(bars=12):
    s = Song(70); s.inst(0, PIANO, 84, 60, 90); s.inst(1, STRINGS, 52, 66, 100)
    prog = [['D3', 'F3', 'A3'], ['Bb2', 'D3', 'F3'], ['F2', 'A2', 'C3'], ['C3', 'E3', 'G3']]
    mel = ['A4', 'F4', 'E4', 'D4', 'F4', 'E4', 'C4', 'D4']
    for b in range(bars):
        base = b * 4; ch = prog[b % 4]
        for i in range(4): s.note(0, base + i, 0.95, ch[i % 3], 46)
        if b % 2 == 0: s.note(0, base, 1.9, mel[(b // 2) % 8], 58); s.note(0, base + 2, 1.9, mel[(b // 2 + 1) % 8], 52)
        s.chord(1, base, 3.95, [c.replace('3', '2') for c in ch[:2]], 34)
    return s

def cue_wish():
    s = Song(150); s.inst(0, GLOCK, 96, 64, 60); s.inst(1, PIZZ, 96, 54, 40); s.inst(2, BRASS, 90, 74, 40); s.inst(DRUMS, 0, 90, 64, 20)
    line = ['C5', 'E5', 'G5', 'C6', 'A5', 'G5', 'E5', 'G5', 'C6', 'D6', 'E6', 'C6']
    for i, p in enumerate(line): s.note(0, i * 0.5, 0.4, p, 80)
    for b in range(3):
        for k in range(4): s.note(1, b * 4 + k, 0.2, ['C3', 'G3', 'A3', 'G3'][k], 80); s.note(DRUMS, b * 4 + k, 0.1, 36 if k % 2 == 0 else 38, 90)
    for at in [2.0, 4.0, 6.0, 8.0]: s.chord(2, at, 0.3, ['C4', 'E4', 'G4'], 90)
    s.chord(2, 9, 1.6, ['C4', 'E4', 'G4', 'C5'], 100); s.note(0, 9, 1.5, 'C6', 100)
    return s

def cue_shop(bars=14):
    s = Song(60); s.inst(0, CONTRABASS, 70, 64, 60); s.inst(1, MUSICBOX, 76, 76, 110); s.inst(2, PIZZ, 60, 44, 50); s.inst(3, STRINGS, 40, 64, 110)
    box = ['E5', 'G5', 'B5', 'A5', 'G5', 'F#5', 'E5', 'B4']
    for b in range(bars):
        base = b * 4
        s.note(0, base, 3.95, 'E1' if b % 4 < 2 else 'C1', 60); s.chord(3, base, 3.95, ['E3', 'B3'] if b % 4 < 2 else ['C3', 'G3'], 26)
        for k in range(4): s.note(2, base + k, 0.1, 'B4' if k % 2 else 'E5', 26)     # tick... tock
        if b % 2 == 1:
            for i in range(4): s.note(1, base + i, 0.9, box[(b * 2 + i) % 8], 54)
    return s

def cue_tiny():
    s = Song(60); s.inst(0, CONTRABASS, 100, 64, 80); s.inst(1, STRINGS, 70, 64, 100); s.inst(2, PIANO, 90, 64, 90)
    s.note(0, 0, 4.0, 'C1', 96); s.chord(1, 0, 4.0, ['C2', 'F#2'], 60); s.chord(2, 0, 3.0, ['C1', 'C2'], 80)
    return s

def cue_tax():
    s = Song(60); s.inst(0, PIANO, 100, 64, 90); s.inst(1, CELESTA, 90, 80, 110); s.inst(2, CONTRABASS, 90, 64, 80)
    s.chord(0, 0, 2.5, ['C1', 'Db1', 'G1', 'C2'], 100); s.note(2, 0, 3, 'C1', 90)
    for i, p in enumerate(['G6', 'Db6', 'C6']): s.note(1, 0.6 + i * 0.35, 0.6, p, 70)
    return s

if __name__ == '__main__':
    render('A_party', cue_party(16)); render('B_rain', cue_rain(12)); render('C_wish', cue_wish())
    render('D_shop', cue_shop(14)); render('E_tiny', cue_tiny()); render('F_tax', cue_tax())
