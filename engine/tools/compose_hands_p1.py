"""Original cues for "2 AM Hands" part 1 (the back-story montage). Same palette as the hook (sparse pizzicato, piano,
celesta, glockenspiel, soft strings) but bright and cheeky: best-friends-who-are-obviously-more.
usage: python tools/compose_hands_p1.py <episode_dir>
  G_besties : bouncy pizz + piano offbeats + glock hook, F major 118 bpm (lab -> phone montage -> campus -> cafeteria)
  I_tyler   : dry "interrogation": pizz walking bass, low clarinet questions, rim ticks, D minor 92 bpm (Tyler doesn't buy it)
  J_button  : celesta + glock sparkle on the notification, then two bars of the besties hook"""
import sys
from compose_music import Song, render, PIANO, PIZZ, GLOCK, CELESTA, CONTRABASS, STRINGS
CLAR = 71
DR = 9

PROG = [('F2', ['F3', 'A3', 'C4']), ('D2', ['D3', 'F3', 'A3']), ('Bb1', ['Bb2', 'D3', 'F3']), ('C2', ['C3', 'E3', 'G3'])]
HOOK = [('C5', 0.5), ('A4', 0.5), ('F4', 0.5), ('A4', 0.25), ('Bb4', 0.25), ('C5', 1.0), ('D5', 0.5), ('C5', 0.5)]

def cue_besties(bars=18):
    s = Song(118); s.inst(0, PIZZ, 104, 54, 40); s.inst(1, CONTRABASS, 90, 64, 30); s.inst(2, GLOCK, 70, 76, 60); s.inst(3, PIANO, 78, 64, 50); s.inst(4, STRINGS, 44, 64, 80)
    for b in range(bars):
        base = b * 4; bass, ch = PROG[b % 4]; sect = b // 4          # 0: lab, 1: phone, 2: memes/cat, 3: campus, 4: cafeteria
        s.note(1, base, 0.5, bass, 88); s.note(1, base + 2, 0.5, bass, 76)
        if sect >= 1: s.note(1, base + 3.5, 0.3, ch[0], 64)
        for e, p in enumerate([ch[0], ch[2], ch[1], ch[2]]): s.note(0, base + e + 0.5, 0.18, p, 58 + (e == 2) * 8)     # pizz off-beats (the bounce)
        if sect >= 1: s.chord(3, base + 1, 0.35, ch[1:], 46); s.chord(3, base + 3, 0.35, ch[1:], 42)                     # piano stabs join
        if b % 2 == 0 and b < bars - 1:
            tt = 0
            for p, d in HOOK: s.note(2, base + tt, d * 0.9, p, 58 + (sect >= 2) * 8); tt += d
        if sect >= 3: s.chord(4, base, 3.9, [ch[0], ch[2]], 30)                                                         # strings warm up outside
        if sect >= 2:
            for e in range(4): s.note(DR, base + e + 0.5, 0.08, 42, 30)
    return s

def cue_tyler(bars=6):
    s = Song(92); s.inst(0, PIZZ, 100, 54, 30); s.inst(1, CLAR, 70, 72, 50); s.inst(2, CELESTA, 60, 80, 70)
    walk = ['D2', 'F2', 'A2', 'G#2', 'G2', 'E2', 'C#2', 'A1']
    for b in range(bars):
        base = b * 4
        for e in range(4): s.note(0, base + e, 0.3, walk[(b * 4 + e) % 8], 76 + (e == 0) * 10)
        s.note(DR, base + 1, 0.05, 37, 40); s.note(DR, base + 3, 0.05, 37, 46)                     # rim ticks
        if b % 2 == 1: s.note(1, base + 0.5, 0.45, 'A3', 58); s.note(1, base + 1.0, 1.2, 'Bb3', 62)   # the "hmm?" question
    s.note(2, bars * 4 - 2, 1.5, 'D6', 40)
    return s

def cue_button():
    s = Song(118); s.inst(0, CELESTA, 84, 70, 80); s.inst(1, GLOCK, 70, 58, 70); s.inst(2, PIZZ, 100, 64, 40); s.inst(3, PIANO, 76, 64, 50)
    for i, p in enumerate(['C5', 'F5', 'A5', 'C6']): s.note(0, i * 0.25, 0.6, p, 66 + i * 4)
    tt = 1.5
    for p, d in HOOK[:6]: s.note(1, tt, d * 0.9, p, 64); tt += d
    s.note(2, 1.5, 0.2, 'F3', 80); s.note(2, 3.5, 0.2, 'C3', 76); s.chord(3, 5.0, 1.4, ['F3', 'A3', 'C4'], 50)
    return s

if __name__ == '__main__':
    render('G_besties', cue_besties(18)); render('I_tyler', cue_tyler(6)); render('J_button', cue_button())
