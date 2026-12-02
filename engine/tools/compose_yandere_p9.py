"""Cues for s83 Part 9 (finale, 2026-11-29), mostly reused writers + one new ending cue.
usage: python tools/compose_yandere_p9.py <episode_dir>
  A_shop    : the thrift shop music box (p2 cue_shop)            - "I need another one" / "Four dollars. Plus tax."
  B_theo    : Theo's goofy bassoon + pizz (p4 cue_theo)           - the dorm, Lambo, abs, "THEO."
  C_jingle  : the far-away ice-cream-truck music box (p3)         - after the snap (played small + lowpassed)
  D_dread   : creepy-lullaby strings + music box (p3 cue_window)  - the door creaks open ... locked
  E_after   : NEW - after the blink: warm, sweet, hazy celesta + soft strings in C major that slowly slide a semitone flat
"""
from compose_music import Song, render, CELESTA, STRINGS, CONTRABASS, PIANO
from compose_yandere_p2 import cue_shop
from compose_yandere_p4 import cue_theo
from compose_yandere_p3 import cue_jingle, cue_window

def cue_after(bars=8):
    s = Song(66); s.inst(0, CELESTA, 70, 70, 120); s.inst(1, STRINGS, 46, 64, 120); s.inst(2, PIANO, 60, 56, 100)
    prog = [['C4', 'E4', 'G4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4']]
    mel = ['E6', 'G6', 'C7', 'B6', 'A6', 'G6', 'E6', 'D6']
    for b in range(bars):
        base = b * 4; ch = prog[b % 4]
        if b >= 5: ch = [p.replace('E', 'Eb').replace('B', 'Bb') for p in ch]   # it goes quietly wrong
        s.chord(1, base, 3.95, ch, 34); s.note(2, base, 3.5, ch[0].replace('4', '2').replace('3', '2'), 30)
        for i in range(2): s.note(0, base + i * 2, 1.8, mel[(b * 2 + i) % 8], 48)
    return s

if __name__ == '__main__':
    render('A_shop', cue_shop(6)); render('B_theo', cue_theo(8)); render('C_jingle', cue_jingle()); render('D_dread', cue_window(8)); render('E_after', cue_after(10))
