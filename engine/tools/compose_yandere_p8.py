"""Cues for s83 Part 8 (2026-11-29): the hotline, the real Mia far away, the doorway, the hug + the mirror.
usage: python tools/compose_yandere_p8.py <episode_dir>
  A_lonely : soft lonely piano (trash -> dialing)                       [reused, p3]
  B_hold   : cheesy cheerful hold music (vibes + bass, 104 bpm) - mixed through a phone lowpass
  C_call   : the call - low drone, sparse celesta, glassy strings          [reused p3 cue_2am]
  D_far    : the real Mia - creepy lullaby strings + music box             [reused p3 cue_window, lowpassed]
  E_door   : she's in the doorway - dread strings + music box              [reused p5 cue_stare]
  F_wrong  : the hug / mirror / glance - NOT sad: a sweet music-box waltz that is subtly wrong
             (minor-2nd clashes, a melody that never resolves) over a low drone + sparse unresolved piano
"""
from compose_music import Song, render, PIANO, CELESTA, STRINGS, CONTRABASS
from compose_yandere_p3 import cue_lonely, cue_2am, cue_window
from compose_yandere_p5 import cue_stare
MUSICBOX, VIBES, ABASS = 10, 11, 32

def cue_hold(bars=6):
    s = Song(104); s.inst(0, VIBES, 84, 60, 60); s.inst(1, ABASS, 80, 64, 30)
    prog = [['C4', 'E4', 'G4', 'B4'], ['A3', 'C4', 'E4', 'G4'], ['D4', 'F4', 'A4', 'C5'], ['G3', 'B3', 'D4', 'F4']]
    bass = ['C2', 'A1', 'D2', 'G1']; mel = ['E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5', 'D5']
    for b in range(bars):
        base = b * 4; ch = prog[b % 4]
        s.note(1, base, 1.4, bass[b % 4], 74); s.note(1, base + 1.5, 0.5, bass[b % 4].replace('1', '2').replace('2', '2'), 60); s.note(1, base + 2, 1.4, bass[b % 4], 70)
        s.chord(0, base + 0.5, 0.9, ch, 44); s.chord(0, base + 2.5, 0.9, ch, 40)
        s.note(0, base, 0.45, mel[(b * 2) % 8], 62); s.note(0, base + 1, 0.45, mel[(b * 2 + 1) % 8], 58); s.note(0, base + 3, 0.9, mel[(b * 2 + 4) % 8], 56)
    return s

def cue_wrong(bars=14):
    s = Song(72); s.inst(0, MUSICBOX, 76, 70, 110); s.inst(1, CONTRABASS, 70, 64, 80); s.inst(2, PIANO, 70, 54, 100); s.inst(3, STRINGS, 34, 64, 120)
    # 3/4 waltz feel written as bars of 3 beats; the tune is sweet ... with a clash under every phrase end
    tune = [['E6', 'G6', 'C7'], ['B6', 'G6', 'E6'], ['F6', 'A6', 'D7'], ['C#7', 'A6', 'F6'],
            ['E6', 'G6', 'C7'], ['B6', 'G6', 'Eb6'], ['D6', 'F6', 'Ab6'], ['G6', 'F#6', 'G6']]
    for b in range(bars):
        base = b * 3
        s.note(1, base, 2.95, ['C1', 'C1', 'Db1', 'C1'][b % 4], 54)
        for i, p in enumerate(tune[b % 8]): s.note(0, base + i, 0.95, p, 50 - (6 if b % 8 == 7 else 0))
        if b % 2 == 1: s.note(2, base + 1.5, 2.5, ['B2', 'F#3', 'Db3', 'B2'][(b // 2) % 4], 34)   # a low piano note that doesn't belong
        if b >= 4: s.chord(3, base, 2.95, ['C4', 'Db4'], 18 + min(10, b))
    return s

if __name__ == '__main__':
    render('A_lonely', cue_lonely(4)); render('B_hold', cue_hold(6)); render('C_call', cue_2am(14)); render('D_far', cue_window(3))
    render('E_door', cue_stare(4)); render('F_wrong', cue_wrong(14))
