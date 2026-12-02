"""Original cues for "What If Your Bully Turned Into a Girl" (same palette as before: pizzicato, celesta, glockenspiel,
piano, soft strings, light percussion), rendered with FluidSynth + GeneralUser GS.
usage: python tools/compose_bully.py <episode_dir> [hook|main]"""
import sys
which = sys.argv[2] if len(sys.argv) > 2 else 'hook'
sys.argv = sys.argv[:2]
from compose_music import Song, render, PIANO, PIZZ, GLOCK, CELESTA, CONTRABASS, STRINGS

TIMPANI, TREM = 47, 44          # GM programs
DR = 9                          # GM drum channel: 36 kick, 38 snare, 42 hat, 49 crash, 47 tom

def cue_hook_pulse(bars=30):
    """Tense (not sad) pizzicato pulse, A minor, 110 bpm. Bars 0-9 the standoff, 10-17 the flashback (darker, sustained),
    18-29 builds (high tremolo riser + tighter hats) into the title."""
    s = Song(110)
    s.inst(0, PIZZ, 108, 50, 30); s.inst(1, CONTRABASS, 96, 64, 20); s.inst(2, STRINGS, 60, 64, 70); s.inst(3, CELESTA, 72, 84, 60)
    s.inst(4, TIMPANI, 92, 64, 40); s.inst(5, TREM, 58, 70, 60)
    prog = [('A1', ['A2', 'E3', 'C4']), ('A1', ['A2', 'E3', 'C4']), ('F1', ['F2', 'C3', 'A3']), ('E1', ['E2', 'B2', 'G#3'])]
    motif = ['E5', 'C5', 'A4', 'B4', 'C5', 'E5', 'D5', 'B4']
    for b in range(bars):
        base = b * 4; bass, ch = prog[b % 4]
        flash = 10 <= b < 18; build = b >= 18; k = (b - 18) / max(1, bars - 18) if build else 0
        # contrabass heartbeat
        s.note(1, base, 0.5, bass, 92); s.note(1, base + 2, 0.5, bass, 80)
        # pizzicato ostinato in eighths (sparser in the flashback)
        for e in range(8):
            if flash and e % 2: continue
            p = [ch[0], ch[1], ch[2], ch[1]][e % 4]
            s.note(0, base + e * 0.5, 0.22, p, 70 + (e % 4 == 0) * 14 + int(18 * k))
        # timpani on every 4th bar downbeat (and every 2nd in the build)
        if b % 4 == 0 or (build and b % 2 == 0): s.note(4, base, 1.5, 'A1' if bass.startswith('A') else bass, 88 + int(20 * k))
        # celesta motif (curious) - not in the flashback
        if not flash and b % 2 == 0:
            for i in range(4): s.note(3, base + 0.5 + i * 0.75, 0.5, motif[(b // 2 * 4 + i) % 8], 56)
        # sustained low strings under the flashback, high tremolo riser in the build
        if flash: s.chord(2, base, 3.95, [ch[0], ch[1]], 52)
        if build: s.note(5, base, 3.95, 'E5' if b % 2 == 0 else 'F5', 40 + int(50 * k)); s.note(5, base, 3.95, 'A4', 34 + int(40 * k))
        # light hats in the build
        if build:
            for e in range(8): s.note(DR, base + e * 0.5, 0.1, 42, 40 + int(40 * k))
    s.note(DR, bars * 4 - 0.5, 0.4, 38, 100)                     # snare pickup into the title
    return s

def cue_title_sting():
    """Punchy title hit: timpani + crash + pizz run up + glock sparkle, resolves to A major (cheeky, not dark)."""
    s = Song(100); s.inst(0, PIZZ, 112, 50, 30); s.inst(1, GLOCK, 86, 80, 50); s.inst(2, TIMPANI, 100, 64, 40); s.inst(3, STRINGS, 80, 64, 60); s.inst(4, PIANO, 80, 64, 40)
    s.note(2, 0, 1.2, 'A1', 120); s.note(DR, 0, 0.5, 49, 110); s.note(DR, 0, 0.2, 36, 120)
    for k, p in enumerate(['A3', 'C#4', 'E4', 'A4', 'C#5', 'E5']): s.note(0, 0.25 + k * 0.25, 0.2, p, 96)
    for k, p in enumerate(['A5', 'E6', 'C#6', 'A6']): s.note(1, 1.0 + k * 0.33, 0.5, p, 76)
    s.chord(3, 0, 3.0, ['A3', 'C#4', 'E4', 'A4'], 70); s.chord(4, 2.0, 2.0, ['A2', 'E3', 'A3', 'C#4'], 72, roll=0.03)
    return s


BASSOON, CLARINET, MARIMBA, HARP = 70, 71, 12, 46

def cue_morning(reps=3):
    """Curious, quirky (mystery-comedy, not sad): celesta + pizz + soft marimba, D dorian, 96 bpm, 8 bars per rep."""
    s = Song(96); s.inst(0, CELESTA, 84, 76, 60); s.inst(1, PIZZ, 96, 46, 30); s.inst(2, MARIMBA, 70, 64, 40); s.inst(3, CONTRABASS, 84, 64, 20)
    prog = [('D2', ['D4', 'F4', 'A4']), ('G2', ['G3', 'B3', 'D4']), ('D2', ['D4', 'F4', 'A4']), ('C3', ['C4', 'E4', 'G4'])] * 2
    mel = ['A5', 'F5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'A5', 'G5', 'E5', 'F5', 'D5', 'E5', 'C5']
    for r in range(reps):
        for b, (bass, ch) in enumerate(prog):
            base = (r * 8 + b) * 4
            s.note(3, base, 0.4, bass, 80); s.note(3, base + 2.5, 0.3, bass, 66)
            for k in range(4): s.note(1, base + k + 0.5, 0.25, ch[k % 3], 64 + (k == 1) * 10)
            s.note(0, base, 0.7, mel[(b * 2) % 16], 60); s.note(0, base + 1.5, 0.7, mel[(b * 2 + 1) % 16], 54)
            if b % 2: s.note(2, base + 3, 0.4, ch[2], 50); s.note(2, base + 3.5, 0.4, ch[1], 44)
    return s

def cue_bounce(reps=3):
    """Bouncy comedy bed: bassoon + pizz + glock, F major, 124 bpm."""
    s = Song(124); s.inst(0, BASSOON, 88, 50, 30); s.inst(1, PIZZ, 100, 64, 30); s.inst(2, GLOCK, 66, 84, 40); s.inst(3, CONTRABASS, 86, 64, 20)
    prog = [('F2', ['F3', 'A3', 'C4']), ('C3', ['E3', 'G3', 'C4']), ('D3', ['D3', 'F3', 'A3']), ('Bb2', ['Bb3', 'D4', 'F4'])] * 2
    mel = ['C4', 'F4', 'A4', 'G4', 'E4', 'C4', 'D4', 'E4', 'F4', 'A4', 'D4', 'F4', 'Bb3', 'D4', 'C4', 'A3']
    for r in range(reps):
        for b, (bass, ch) in enumerate(prog):
            base = (r * 8 + b) * 4
            for k in range(4): s.note(3, base + k, 0.35, bass if k % 2 == 0 else ch[0], 84 - (k % 2) * 10)
            for k in range(4): s.chord(1, base + k + 0.5, 0.25, ch, 60)
            s.note(0, base, 0.45, mel[(b * 2) % 16], 76); s.note(0, base + 1, 0.45, mel[(b * 2 + 1) % 16], 70); s.note(0, base + 2.5, 0.4, mel[(b * 2 + 2) % 16], 66)
            if b % 4 == 3: s.note(2, base + 3.5, 0.5, 'C6', 60)
    return s

def cue_deal(reps=3):
    """Sneaky 'we have a plan' bed: clarinet + pizz + light hats, A minor, 108 bpm."""
    s = Song(108); s.inst(0, CLARINET, 84, 54, 40); s.inst(1, PIZZ, 100, 64, 25); s.inst(3, CONTRABASS, 90, 64, 20)
    bass = ['A1', 'A1', 'F1', 'E1', 'A1', 'C2', 'D2', 'E1']
    mel = ['E4', 'A4', 'C5', 'B4', 'A4', 'E4', 'F4', 'E4', 'D4', 'F4', 'A4', 'G#4', 'A4', 'C5', 'B4', 'G#4']
    for r in range(reps):
        for b in range(8):
            base = (r * 8 + b) * 4
            s.note(3, base, 0.4, bass[b], 86); s.note(3, base + 2, 0.4, bass[b], 74)
            for k in range(8): s.note(1, base + k * 0.5, 0.18, ['A3', 'C4', 'E4', 'C4'][k % 4], 56 + (k % 4 == 0) * 14)
            s.note(0, base + 0.5, 0.6, mel[(b * 2) % 16], 66); s.note(0, base + 2.5, 0.9, mel[(b * 2 + 1) % 16], 60)
            for k in range(4): s.note(9, base + k + 0.5, 0.1, 42, 36)
    return s

def cue_gossip(reps=3):
    """Gossip / rumour bed: tiptoe pizz + glock + light woodblock, Bb major, 116 bpm (playful, a bit cheeky)."""
    s = Song(116); s.inst(0, PIZZ, 104, 50, 30); s.inst(1, GLOCK, 70, 84, 50); s.inst(2, CLARINET, 70, 40, 40); s.inst(3, CONTRABASS, 84, 64, 20)
    prog = [('Bb1', ['Bb3', 'D4', 'F4']), ('G1', ['G3', 'Bb3', 'D4']), ('Eb2', ['Eb3', 'G3', 'Bb3']), ('F1', ['F3', 'A3', 'C4'])] * 2
    for r in range(reps):
        for b, (bass, ch) in enumerate(prog):
            base = (r * 8 + b) * 4
            s.note(3, base, 0.35, bass, 82); s.note(3, base + 2, 0.35, bass, 70)
            for k in range(8):
                if k % 4 == 3: continue
                s.note(0, base + k * 0.5, 0.18, ch[(k * 2) % 3], 60 + (k % 2 == 0) * 12)
            if b % 2 == 0: s.note(1, base + 1.5, 0.4, ch[2][:-1] + '6', 54); s.note(1, base + 1.75, 0.4, ch[1][:-1] + '6', 48)
            s.note(2, base + 3, 0.8, ch[2], 50)
            s.note(9, base + 0.5, 0.1, 76, 50); s.note(9, base + 2.5, 0.1, 77, 44)
    return s

def cue_tender(reps=3):
    """Warm, gentle (hopeful, not sad): piano arpeggios + soft strings + harp, A major, 72 bpm."""
    s = Song(72); s.inst(0, PIANO, 86, 64, 55); s.inst(1, STRINGS, 50, 64, 70); s.inst(2, HARP, 70, 80, 60)
    prog = [('A2', ['A3', 'C#4', 'E4']), ('E2', ['G#3', 'B3', 'E4']), ('F#2', ['F#3', 'A3', 'C#4']), ('D2', ['D3', 'F#3', 'A3'])] * 2
    mel = ['E5', 'C#5', 'B4', 'A4', 'C#5', 'B4', 'A4', 'F#4', 'A4', 'B4', 'C#5', 'E5', 'D5', 'C#5', 'B4', 'A4']
    for r in range(reps):
        for b, (bass, ch) in enumerate(prog):
            base = (r * 8 + b) * 4
            s.note(0, base, 3.8, bass, 48)
            for k, p in enumerate(ch * 2 + ch[:2]): s.note(0, base + k * 0.5, 0.9, p, 34 + (k % 3) * 3)
            s.note(0, base, 1.8, mel[(b * 2) % 16], 50); s.note(0, base + 2, 1.8, mel[(b * 2 + 1) % 16], 46)
            s.chord(1, base, 3.95, ch, 30)
            if b % 4 == 0: s.note(2, base + 3, 0.9, mel[(b * 2) % 16], 36)
    return s

def cue_fight(reps=3):
    """Action (playful-heroic, not scary): driving low strings + timpani + snare, D minor, 128 bpm."""
    s = Song(128); s.inst(0, STRINGS, 96, 64, 50); s.inst(1, PIZZ, 100, 50, 30); s.inst(2, TIMPANI, 100, 64, 40); s.inst(3, CONTRABASS, 96, 64, 20); s.inst(4, TREM, 60, 70, 60)
    bass = ['D2', 'D2', 'Bb1', 'C2', 'D2', 'F2', 'G1', 'A1']
    for r in range(reps):
        for b in range(8):
            base = (r * 8 + b) * 4
            for k in range(8): s.note(3, base + k * 0.5, 0.3, bass[b], 80 + (k % 4 == 0) * 16)
            s.chord(0, base, 1.9, [bass[b][:-1] + '3', 'F3' if b % 2 == 0 else 'E3', 'A3'], 60); s.chord(0, base + 2, 1.9, [bass[b][:-1] + '3', 'A3', 'D4'], 64)
            s.note(2, base, 0.8, bass[b], 96); s.note(DR, base + 1, 0.1, 38, 80); s.note(DR, base + 3, 0.1, 38, 86); s.note(DR, base + 3.5, 0.1, 38, 60)
            for k in range(8): s.note(DR, base + k * 0.5, 0.05, 42, 44)
            s.note(4, base, 3.9, 'A4' if b % 2 else 'D5', 46 + r * 8)
    return s

def cue_victory():
    """Big crowd-explosion swell: strings + glock + crash, D major, 120 bpm, 4 bars."""
    s = Song(120); s.inst(0, STRINGS, 110, 64, 60); s.inst(1, GLOCK, 80, 84, 50); s.inst(2, PIZZ, 100, 50, 30); s.inst(3, TIMPANI, 100, 64, 40)
    s.note(DR, 0, 0.5, 49, 120); s.note(3, 0, 1, 'D2', 120)
    for b, ch in enumerate([['D3', 'F#3', 'A3', 'D4'], ['G3', 'B3', 'D4', 'G4'], ['A3', 'C#4', 'E4', 'A4'], ['D3', 'F#3', 'A3', 'D4']]):
        s.chord(0, b * 4, 3.9, ch, 88); s.note(1, b * 4 + 1, 0.5, ch[3][:-1] + '6', 70)
        for k in range(4): s.chord(2, b * 4 + k + 0.5, 0.3, ch[:3], 70)
    return s

def cue_ending(reps=3):
    """Warm, bouncy ending: piano + pizz + glock, F major, 104 bpm."""
    s = Song(104); s.inst(0, PIANO, 90, 64, 50); s.inst(1, PIZZ, 96, 50, 30); s.inst(2, GLOCK, 66, 84, 50); s.inst(3, CONTRABASS, 84, 64, 20)
    prog = [('F2', ['F3', 'A3', 'C4']), ('C3', ['E3', 'G3', 'C4']), ('D3', ['D3', 'F3', 'A3']), ('Bb2', ['Bb3', 'D4', 'F4'])] * 2
    mel = ['A4', 'C5', 'F5', 'E5', 'C5', 'G4', 'A4', 'D5', 'F5', 'E5', 'D5', 'C5', 'Bb4', 'D5', 'C5', 'A4']
    for r in range(reps):
        for b, (bass, ch) in enumerate(prog):
            base = (r * 8 + b) * 4
            s.note(3, base, 0.5, bass, 84); s.note(3, base + 2, 0.5, bass, 72)
            for k in range(4): s.chord(1, base + k + 0.5, 0.25, ch, 56)
            s.note(0, base, 0.9, mel[(b * 2) % 16], 64); s.note(0, base + 1.5, 0.9, mel[(b * 2 + 1) % 16], 58); s.chord(0, base, 3.8, ch, 40)
            if b % 2: s.note(2, base + 3.5, 0.5, ch[2][:-1] + '6', 52)
    return s

EPIANO, VIBES, FBASS, NYLON, PAD_WARM, PAD_SWEEP, SHAKER_NOTE = 4, 11, 33, 24, 89, 95, 70

def cue_lofi(reps=4, drums=True):
    """Cozy reflective lo-fi (warm, NOT sad): electric piano maj7/9 chords, round bass, sparse vibraphone, brushed kit, C major, 82 bpm."""
    s = Song(82); s.inst(0, EPIANO, 84, 58, 60); s.inst(1, FBASS, 92, 64, 20); s.inst(2, VIBES, 62, 76, 70); s.inst(3, PAD_WARM, 34, 64, 80)
    prog = [('F2', ['E3', 'A3', 'C4', 'G4']), ('E2', ['D3', 'G3', 'B3', 'E4']), ('D2', ['C3', 'F3', 'A3', 'E4']), ('G2', ['F3', 'B3', 'D4', 'A4'])] * 2
    mel = ['G5', 'E5', None, 'D5', 'C5', None, 'E5', 'G5', 'A5', None, 'G5', 'E5', 'D5', 'E5', None, 'C5']
    sw = 0.08
    for r in range(reps):
        for b, (bass, ch) in enumerate(prog):
            base = (r * 8 + b) * 4
            s.chord(0, base, 1.7, ch, 46, roll=0.03); s.chord(0, base + 2.5 + sw, 1.3, ch[1:], 38, roll=0.02)
            s.note(1, base, 1.4, bass, 70); s.note(1, base + 2.5, 0.8, bass, 56); s.note(1, base + 3.5, 0.4, bass[:-1] + str(int(bass[-1]) + 1), 50)
            s.chord(3, base, 3.95, ch[:3], 28)
            m1, m2 = mel[(b * 2) % 16], mel[(b * 2 + 1) % 16]
            if r > 0 and m1: s.note(2, base + 1, 0.9, m1, 44)
            if r > 0 and m2: s.note(2, base + 3 + sw, 0.7, m2, 38)
            if drums and r > 0:
                s.note(DR, base, 0.1, 36, 54); s.note(DR, base + 2.5 + sw, 0.1, 36, 40); s.note(DR, base + 1, 0.1, 37, 46); s.note(DR, base + 3, 0.1, 37, 50)
                for k in range(8): s.note(DR, base + k * 0.5 + (sw if k % 2 else 0), 0.05, 42, 26 + (k % 2) * 6)
    return s

def cue_hope(reps=4):
    """Gentle uplifting (kindness / apology): nylon guitar arpeggios, piano melody, soft string lift, shaker, D major, 92 bpm."""
    s = Song(92); s.inst(0, NYLON, 88, 52, 50); s.inst(1, PIANO, 74, 70, 55); s.inst(2, STRINGS, 44, 64, 75); s.inst(3, FBASS, 80, 64, 20)
    prog = [('D2', ['D3', 'F#3', 'A3', 'D4']), ('A1', ['C#3', 'E3', 'A3', 'E4']), ('B1', ['D3', 'F#3', 'B3', 'F#4']), ('G1', ['D3', 'G3', 'B3', 'D4'])] * 2
    mel = ['F#5', 'E5', 'D5', 'E5', 'A4', 'C#5', 'E5', 'D5', 'B4', 'D5', 'F#5', 'E5', 'D5', 'B4', 'A4', 'D5']
    for r in range(reps):
        for b, (bass, ch) in enumerate(prog):
            base = (r * 8 + b) * 4
            for k, p in enumerate([ch[0], ch[2], ch[1], ch[3], ch[2], ch[1], ch[3], ch[2]]): s.note(0, base + k * 0.5, 0.7, p, 52 + (k == 0) * 10)
            s.note(3, base, 1.8, bass, 64); s.note(3, base + 2, 1.8, bass, 54)
            if r > 0: s.note(1, base, 1.4, mel[(b * 2) % 16], 52); s.note(1, base + 2, 1.4, mel[(b * 2 + 1) % 16], 48)
            if r > 1: s.chord(2, base, 3.95, [ch[1], ch[2], ch[3]], 30 + r * 4)
            if r > 0:
                for k in range(8): s.note(DR, base + k * 0.5, 0.05, SHAKER_NOTE, 30 + (k % 2) * 8)
                s.note(DR, base + 1, 0.1, 37, 34); s.note(DR, base + 3, 0.1, 37, 38)
    return s

def cue_build(bars=12):
    """Ambient tension build (not sad): warm pad + low drone, a ticking pulse that speeds up, rising string tremolo, E minor-ish, 96 bpm."""
    s = Song(96); s.inst(0, PAD_WARM, 70, 64, 90); s.inst(1, PAD_SWEEP, 50, 64, 90); s.inst(2, TREM, 60, 64, 70); s.inst(3, CONTRABASS, 80, 64, 40)
    chords = [['E3', 'B3', 'G4'], ['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['B2', 'F#3', 'D#4']]
    for b in range(bars):
        base = b * 4; ch = chords[(b // 2) % 4]; k = b / (bars - 1)
        s.chord(0, base, 3.95, ch, int(36 + 30 * k)); s.note(3, base, 3.9, ch[0][:-1] + '1' if ch[0][-1] == '2' else ch[0][:-1] + '2', int(40 + 30 * k))
        if b % 2 == 0: s.chord(1, base, 7.9, [ch[1], ch[2]], int(24 + 26 * k))
        if b >= bars // 3: s.note(2, base, 3.9, ch[2][:-1] + '5', int(30 + 50 * k))
        step = 1.0 if k < 0.35 else 0.5 if k < 0.7 else 0.25
        t = 0.0
        while t < 4: s.note(DR, base + t, 0.05, 76 if int(t / step) % 2 == 0 else 77, int(34 + 36 * k)); t += step
        if b >= bars - 3: s.note(DR, base, 0.1, 36, int(50 + 40 * k))
    s.note(DR, bars * 4 - 0.5, 0.4, 49, 70)
    return s

if __name__ == '__main__':
    if which == 'hook':
        render('A_hook_pulse', cue_hook_pulse()); render('B_title_sting', cue_title_sting())
    if which == 'extra':
        render('L_soft', cue_lofi(drums=False)); render('L_lofi', cue_lofi()); render('M_hope', cue_hope()); render('N_build', cue_build(15))
    if which == 'main':
        render('C_morning', cue_morning()); render('D_bounce', cue_bounce()); render('E_deal', cue_deal()); render('F_gossip', cue_gossip()); render('G_tender', cue_tender()); render('H_fight', cue_fight()); render('I_victory', cue_victory()); render('J_ending', cue_ending()); render('K_pulse', cue_hook_pulse())
