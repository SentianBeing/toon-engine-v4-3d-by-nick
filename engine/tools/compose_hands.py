"""Original cues for the "2 AM Hands" hook: suspicious + cheeky (not horror), same palette (pizzicato, celesta,
glockenspiel, piano, soft strings, light percussion). FluidSynth + GeneralUser GS.
usage: python tools/compose_hands.py <episode_dir>
  A_2am_tiptoe : creeping pizzicato tiptoe + celesta question motif + soft contrabass, D minor 84 bpm (opening -> the hands)
  B_heartrace  : same key, faster pulse + tremolo riser + heartbeat timpani (heart racing / grab the sheets)
  C_hush       : near-silence: sustained low strings + one celesta note (nobody's there / realisation)
  D_sultry     : cheeky-suspicious lounge pizz + clarinet + brushed hats (it's happening to HER... good with his hands)
  E_tyler      : dry comedy bassoon + pizz button (Tyler)"""
import sys
from compose_music import Song, render, PIANO, PIZZ, GLOCK, CELESTA, CONTRABASS, STRINGS
TREM, TIMP, CLAR, BASSOON = 44, 47, 71, 70
DR = 9

def cue_tiptoe(bars=10):
    s = Song(84); s.inst(0, PIZZ, 100, 54, 40); s.inst(1, CONTRABASS, 92, 64, 30); s.inst(2, CELESTA, 78, 80, 70); s.inst(3, STRINGS, 52, 64, 80)
    prog = [('D2', ['D3', 'F3', 'A3']), ('D2', ['D3', 'F3', 'A3']), ('Bb1', ['Bb2', 'D3', 'F3']), ('A1', ['A2', 'C#3', 'E3'])]
    motif = ['A4', 'F4', 'E4', 'D4', 'E4', 'F4', 'A4', 'G#4']
    for b in range(bars):
        base = b * 4; bass, ch = prog[b % 4]
        s.note(1, base, 0.6, bass, 84)
        for e, p in enumerate([ch[0], None, ch[1], ch[2], None, ch[1], ch[0], None]):      # tiptoe: notes with gaps
            if p: s.note(0, base + e * 0.5, 0.2, p, 64 + (e == 0) * 12)
        if b % 2 == 1:
            for i in range(4): s.note(2, base + 0.5 + i * 0.5, 0.4, motif[(b // 2 * 4 + i) % 8], 52)
        s.chord(3, base, 3.9, [ch[0], ch[2]], 30 + b * 2)
    return s

def cue_heartrace(bars=6):
    s = Song(112); s.inst(0, PIZZ, 106, 54, 40); s.inst(1, CONTRABASS, 96, 64, 30); s.inst(2, TREM, 60, 70, 70); s.inst(3, TIMP, 92, 64, 40)
    for b in range(bars):
        base = b * 4; k = b / bars
        for e in range(8): s.note(0, base + e * 0.5, 0.18, ['D3', 'A3', 'F3', 'A3'][e % 4], 66 + int(30 * k))
        for q in (0, 0.45, 2, 2.45): s.note(3, base + q, 0.3, 'D2', 70 + int(40 * k) - (20 if q % 2 else 0))   # heartbeat lub-dub
        s.note(1, base, 1.8, 'D2', 90); s.note(1, base + 2, 1.8, 'C2' if b % 2 else 'Bb1', 84)
        s.note(2, base, 3.95, 'A4' if b < bars - 2 else 'Bb4', 36 + int(60 * k)); s.note(2, base, 3.95, 'D5', 30 + int(50 * k))
    return s

def cue_hush():
    s = Song(60); s.inst(0, STRINGS, 60, 64, 90); s.inst(1, CELESTA, 70, 70, 90); s.inst(2, CONTRABASS, 80, 64, 60)
    s.chord(0, 0, 7.8, ['D3', 'A3'], 38); s.note(2, 0, 7.8, 'D2', 52)
    s.note(1, 2.0, 2.0, 'A5', 44); s.note(1, 5.0, 2.5, 'G#5', 40)
    return s

def cue_sultry(bars=8):
    s = Song(96); s.inst(0, PIZZ, 100, 50, 40); s.inst(1, CONTRABASS, 96, 64, 30); s.inst(2, CLAR, 78, 78, 60); s.inst(3, PIANO, 70, 64, 50)
    prog = [('D2', ['D3', 'F3', 'C4']), ('G1', ['G2', 'Bb2', 'F3']), ('D2', ['D3', 'F3', 'C4']), ('A1', ['A2', 'E3', 'G3'])]
    mel = [('F4', 0.5), ('A4', 0.5), ('C5', 1.0), ('B4', 0.5), ('Bb4', 0.5), ('A4', 1.0)]
    for b in range(bars):
        base = b * 4; bass, ch = prog[b % 4]
        s.note(1, base, 0.8, bass, 90); s.note(1, base + 1.5, 0.4, bass, 70); s.note(1, base + 3, 0.6, bass, 80)
        s.note(0, base + 1, 0.2, ch[1], 70); s.note(0, base + 3, 0.2, ch[2], 70)
        for e in range(4): s.note(DR, base + e + 0.5, 0.1, 42, 38 + (e % 2) * 12)       # brushed off-beat hats
        if b % 2 == 0:
            tt = 0
            for p, d in mel: s.note(2, base + tt, d * 0.95, p, 70); tt += d
        s.chord(3, base + 2, 1.5, ch, 40, roll=0.04)
    return s

def cue_tyler():
    s = Song(116); s.inst(0, BASSOON, 92, 60, 30); s.inst(1, PIZZ, 100, 64, 30)
    for i, (p, d) in enumerate([('D3', 0.5), ('F3', 0.5), ('E3', 0.5), ('C#3', 1.0), ('D3', 0.5), ('A2', 1.0), ('D3', 1.5)]):
        s.note(0, sum(x[1] for x in [('D3', 0.5), ('F3', 0.5), ('E3', 0.5), ('C#3', 1.0), ('D3', 0.5), ('A2', 1.0), ('D3', 1.5)][:i]), d * 0.9, p, 80)
    s.note(1, 5.5, 0.3, 'D3', 96); s.note(1, 5.75, 0.3, 'A2', 96)
    return s

if __name__ == '__main__':
    render('A_2am_tiptoe', cue_tiptoe(12)); render('B_heartrace', cue_heartrace(6)); render('C_hush', cue_hush())
    render('D_sultry', cue_sultry(8)); render('E_tyler', cue_tyler())
