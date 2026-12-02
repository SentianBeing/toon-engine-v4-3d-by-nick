"""Original cues for "2 AM Hands" part 9: Ava goes to war.
  X_march : comic war-montage march - snare cadence, kick on 1, tuba ostinato in Bb, a tiny trumpet fanfare every 4 bars; 116 bpm
  Y_fanfare: one-bar 'mission' fanfare hit (snare flam + trumpet + timpani), used on the stamped cards"""
from compose_music import Song, render
DR, TUBA, TRUMPET, TIMP, PICC = 9, 58, 56, 47, 72
def cue_march(bars=14):
    s = Song(116); s.inst(0, TUBA, 96, 60, 30); s.inst(1, TRUMPET, 74, 70, 40); s.inst(2, PICC, 58, 80, 50); s.inst(DR, 0, 100, 64, 30)
    bass = ['Bb1', 'F2', 'Bb1', 'F2', 'Eb2', 'Bb1', 'F2', 'C2']
    for b in range(bars):
        base = b * 4
        for e in range(4): s.note(0, base + e, 0.4, bass[(b * 2 + e // 2) % 8] if e % 2 == 0 else ('F2' if b % 2 == 0 else 'Bb2'), 72)
        s.note(DR, base, 0.2, 36, 90); s.note(DR, base + 2, 0.2, 36, 70)
        for x in (0.5, 1, 1.5, 1.75, 2.5, 3, 3.5, 3.75): s.note(DR, base + x, 0.1, 38, 54 if x % 1 else 70)
        if b % 4 == 3: [s.note(1, base + o, d, p, 76) for o, d, p in ((0, 0.4, 'Bb4'), (0.5, 0.4, 'D5'), (1, 0.4, 'F5'), (2, 1.6, 'Bb5'))]
        if b % 2 == 1: s.note(2, base + 3.5, 0.3, 'F6', 50)
    return s
def cue_fanfare():
    s = Song(116); s.inst(1, TRUMPET, 90, 64, 40); s.inst(3, TIMP, 100, 64, 30); s.inst(DR, 0, 110, 64, 30)
    s.note(DR, 0, 0.1, 38, 70); s.note(DR, 0.06, 0.1, 38, 110); s.note(DR, 0.06, 0.4, 49, 90)
    s.chord(1, 0.06, 1.2, ['Bb4', 'D5', 'F5'], 92); s.note(3, 0.06, 1.0, 'Bb2', 110)
    return s
if __name__ == '__main__':
    render('X_march', cue_march(14)); render('Y_fanfare', cue_fanfare())
