"""Original cues for the camp hook (pizzicato + glockenspiel + piano), rendered with FluidSynth + GeneralUser GS.
usage: python tools/compose_camp.py <episode_dir>"""
import sys
sys.argv = sys.argv[:2]
import sys as _s
from compose_music import Song, render, PIANO, PIZZ, GLOCK, CELESTA, CONTRABASS, STRINGS

def cue_camp():      # bright, bouncy G major montage bed, 116 bpm, 6 bars
    s = Song(116); s.inst(0, PIZZ, 108, 50, 30); s.inst(1, GLOCK, 78, 80, 40); s.inst(2, PIANO, 74, 64, 35); s.inst(3, CONTRABASS, 90, 64, 20)
    prog = [('G2', ['G3', 'B3', 'D4']), ('C3', ['C4', 'E4', 'G4']), ('D3', ['D4', 'F#4', 'A4']), ('G2', ['G3', 'B3', 'D4']),
            ('E2', ['E3', 'G3', 'B3']), ('C3', ['C4', 'E4', 'G4'])]
    mel = ['D5', 'B4', 'G4', 'B4', 'E5', 'C5', 'G4', 'C5', 'F#5', 'D5', 'A4', 'D5', 'G5', 'D5', 'B4', 'G4', 'E5', 'B4', 'G4', 'B4', 'E5', 'G5', 'A5', 'B5']
    for b, (bass, ch) in enumerate(prog):
        base = b * 4
        for k in range(4):
            s.note(3, base + k, 0.45, bass if k % 2 == 0 else bass[:-1] + str(int(bass[-1]) + 1), 84)
            s.chord(0, base + k + 0.5, 0.35, ch, 70 + (k % 2) * 8)
        for k in range(4): s.note(1, base + k, 0.5, mel[b * 4 + k], 66)
        s.chord(2, base, 1.8, ch, 46)
    return s

def cue_title():     # mischievous little sting under the title card
    s = Song(100); s.inst(0, PIZZ, 110, 50, 30); s.inst(1, CELESTA, 90, 76, 60); s.inst(2, PIANO, 80, 64, 40)
    for k, p in enumerate(['E3', 'G3', 'B3', 'D#4', 'E4', 'B3']): s.note(0, k * 0.5, 0.3, p, 86)
    for k, p in enumerate(['B5', 'G5', 'E5', 'F#5', 'G5']): s.note(1, 0.25 + k * 0.5, 0.45, p, 70)
    s.chord(2, 3.0, 2.0, ['E3', 'B3', 'E4', 'G4'], 70, roll=0.04)
    return s

def cue_sneak():     # sneaky pizzicato heist bed, D minor, 104 bpm, 8 bars
    s = Song(104); s.inst(0, PIZZ, 106, 50, 25); s.inst(1, CONTRABASS, 92, 64, 20); s.inst(2, GLOCK, 60, 84, 40)
    bass = ['D2', 'D2', 'A1', 'A1', 'Bb1', 'Bb1', 'A1', 'C#2']
    mel = ['D4', 'F4', 'A4', 'F4', 'E4', 'G4', 'A4', 'C#4', 'D4', 'F4', 'Bb4', 'A4', 'G4', 'E4', 'C#4', 'E4']
    for b in range(8):
        base = b * 4; s.note(1, base, 0.4, bass[b], 86); s.note(1, base + 2, 0.4, bass[b], 76)
        for k in range(2): s.note(0, base + k * 2 + 0.5, 0.25, mel[(b * 2 + k) % 16], 84); s.note(0, base + k * 2 + 1.25, 0.25, mel[(b * 2 + k + 1) % 16], 70)
        if b % 2 == 1: s.note(2, base + 3.5, 0.4, 'A5', 50)
    return s

def cue_warm():      # warm, bright ending: piano + celesta, F major, 84 bpm, 8 bars
    s = Song(84); s.inst(0, PIANO, 88, 64, 50); s.inst(1, CELESTA, 70, 80, 60); s.inst(2, PIZZ, 70, 40, 30)
    prog = [('F2', ['F3', 'A3', 'C4']), ('C3', ['E3', 'G3', 'C4']), ('D3', ['D3', 'F3', 'A3']), ('Bb2', ['Bb3', 'D4', 'F4'])] * 2
    mel = ['A4', 'C5', 'G4', 'E4', 'F4', 'A4', 'D5', 'C5', 'A4', 'C5', 'E5', 'G4', 'F4', 'A4', 'C5', 'F5']
    for b, (bass, ch) in enumerate(prog):
        base = b * 4; s.note(0, base, 3.8, bass, 60)
        for k, p in enumerate(ch * 2): s.note(0, base + k * 0.5, 0.9, p, 40 + (k % 3) * 4)
        s.note(1, base, 1.8, mel[b * 2], 56); s.note(1, base + 2, 1.8, mel[b * 2 + 1], 52)
        s.note(2, base + 1, 0.3, ch[0], 46); s.note(2, base + 3, 0.3, ch[1], 42)
    return s

MARIMBA, BASSOON, CLARINET, HARP = 12, 70, 71, 46

def cue_ghost_cabin(reps=4):   # curious, light-mysterious (not sad): celesta + pizz + soft strings, E minor/G, 88 bpm
    s = Song(88); s.inst(0, CELESTA, 84, 70, 70); s.inst(1, PIZZ, 92, 44, 35); s.inst(2, STRINGS, 52, 64, 70); s.inst(3, CONTRABASS, 80, 64, 30)
    prog = [('E2', ['E4', 'G4', 'B4']), ('C3', ['C4', 'E4', 'G4']), ('A2', ['A3', 'C4', 'E4']), ('B2', ['B3', 'D#4', 'F#4'])] * 2
    mel = ['B5', 'G5', 'E5', 'F#5', 'G5', 'E5', 'C6', 'B5', 'A5', 'E5', 'C5', 'E5', 'D#5', 'F#5', 'B4', 'D#5']
    for r in range(reps):
        for b, (bass, ch) in enumerate(prog):
            base = (r * 8 + b) * 4
            s.note(3, base, 1.8, bass, 70); s.note(3, base + 2, 1.8, bass, 60)
            s.chord(2, base, 3.9, ch, 34)
            for k in range(4): s.note(1, base + k + 0.5, 0.3, ch[k % 3], 60 + (k % 2) * 8)
            s.note(0, base, 1.4, mel[(b * 2) % 16], 58); s.note(0, base + 2, 1.4, mel[(b * 2 + 1) % 16], 52)
    return s

def up8(p): return p[:-1] + str(int(p[-1]) + 1)

def cue_explainer(reps=5):     # bouncy marimba + pizz explainer groove, C major, 112 bpm
    s = Song(112); s.inst(0, MARIMBA, 96, 60, 30); s.inst(1, PIZZ, 96, 40, 25); s.inst(2, GLOCK, 58, 84, 45); s.inst(3, CONTRABASS, 92, 64, 20)
    prog = [('C2', ['C4', 'E4', 'G4']), ('A1', ['A3', 'C4', 'E4']), ('F1', ['F3', 'A3', 'C4']), ('G1', ['G3', 'B3', 'D4'])]
    mel = ['E5', 'G5', 'C6', 'G5', 'A5', 'E5', 'C5', 'E5', 'F5', 'A5', 'C6', 'A5', 'G5', 'D5', 'B4', 'D5']
    for r in range(reps):
        for b, (bass, ch) in enumerate(prog * 2):
            base = (r * 8 + b) * 4
            for k in range(4): s.note(3, base + k, 0.4, bass if k % 2 == 0 else up8(bass), 84)
            arp = ch + [up8(ch[0])]
            for k in range(8): s.note(0, base + k * 0.5, 0.3, arp[k % 4], 62 + (k % 2) * 10)
            s.note(1, base + 1, 0.3, mel[(b * 2) % 16], 70); s.note(1, base + 3, 0.3, mel[(b * 2 + 1) % 16], 66)
            if b % 2 == 1: s.note(2, base + 3.5, 0.4, mel[(b * 2) % 16], 46)
    return s

def cue_comedy(reps=4):        # playful bassoon + pizz comedy bed, F major, 124 bpm
    s = Song(124); s.inst(0, BASSOON, 92, 54, 30); s.inst(1, PIZZ, 100, 76, 25); s.inst(2, CLARINET, 70, 40, 35); s.inst(3, CONTRABASS, 88, 64, 20)
    prog = [('F2', ['F4', 'A4', 'C5']), ('C2', ['E4', 'G4', 'C5']), ('D2', ['D4', 'F4', 'A4']), ('C2', ['E4', 'G4', 'Bb4'])]
    bmel = ['F3', 'A3', 'C4', 'A3', 'G3', 'E3', 'C3', 'E3', 'D3', 'F3', 'A3', 'F3', 'E3', 'G3', 'Bb3', 'C4']
    for r in range(reps):
        for b, (bass, ch) in enumerate(prog * 2):
            base = (r * 8 + b) * 4
            s.note(3, base, 0.35, bass, 86); s.note(3, base + 2, 0.35, bass, 76)
            for k in range(4): s.note(0, base + k, 0.3, bmel[(b * 4 + k) % 16], 74 if k % 2 == 0 else 62)
            s.chord(1, base + 1.5, 0.25, ch, 66); s.chord(1, base + 3.5, 0.25, ch, 60)
            if b % 4 == 3:
                s.note(2, base + 2, 0.25, ch[2], 56); s.note(2, base + 2.5, 0.25, ch[1], 52); s.note(2, base + 3, 0.6, ch[0], 50)
    return s

def cue_tension(reps=3):       # suspense (not sad): low string ostinato + pizz pulse, D minor, 100 bpm
    s = Song(100); s.inst(0, STRINGS, 70, 64, 50); s.inst(1, CONTRABASS, 96, 64, 30); s.inst(2, PIZZ, 84, 50, 30); s.inst(3, CELESTA, 52, 80, 70)
    prog = [('D2', ['D3', 'F3', 'A3']), ('D2', ['D3', 'F3', 'Bb3']), ('C2', ['C3', 'E3', 'G3']), ('A1', ['C#3', 'E3', 'A3'])]
    for r in range(reps):
        for b, (bass, ch) in enumerate(prog * 2):
            base = (r * 8 + b) * 4
            for k in range(8): s.note(1, base + k * 0.5, 0.35, bass, 70 + (k % 4 == 0) * 14)
            s.chord(0, base, 3.9, ch, 40 + r * 6)
            for k in range(4): s.note(2, base + k + 0.75, 0.2, ch[2 - k % 3], 54)
            if b % 2 == 1: s.note(3, base + 2, 1.5, ch[2][:-1] + '5', 40)
    return s

def cue_tender(reps=3):        # warm, gentle (hopeful, not sad): piano arpeggios + harp, A major, 76 bpm
    s = Song(76); s.inst(0, PIANO, 86, 60, 55); s.inst(1, HARP, 66, 76, 60); s.inst(2, STRINGS, 44, 64, 70)
    prog = [('A2', ['A3', 'C#4', 'E4']), ('E2', ['G#3', 'B3', 'E4']), ('F#2', ['F#3', 'A3', 'C#4']), ('D2', ['F#3', 'A3', 'D4'])] * 2
    mel = ['C#5', 'E5', 'B4', 'E5', 'A4', 'C#5', 'D5', 'F#5', 'E5', 'C#5', 'B4', 'G#4', 'A4', 'C#5', 'D5', 'A4']
    for r in range(reps):
        for b, (bass, ch) in enumerate(prog):
            base = (r * 8 + b) * 4
            s.note(0, base, 3.8, bass, 52)
            for k, p in enumerate(ch * 2 + ch[:2]): s.note(0, base + k * 0.5, 0.9, p, 34 + (k % 3) * 3)
            s.note(1, base, 1.8, mel[(b * 2) % 16], 48); s.note(1, base + 2, 1.8, mel[(b * 2 + 1) % 16], 44)
            s.chord(2, base, 3.9, ch, 26)
    return s

def cue_emotional(reps=2):     # the confession / "she's gone": soft piano + strings swell, D major (vi-IV-I-V), 68 bpm
    s = Song(68); s.inst(0, PIANO, 92, 60, 60); s.inst(1, STRINGS, 66, 64, 75); s.inst(2, CELESTA, 48, 80, 70)
    prog = [('B1', ['B3', 'D4', 'F#4']), ('G1', ['B3', 'D4', 'G4']), ('D2', ['A3', 'D4', 'F#4']), ('A1', ['A3', 'C#4', 'E4'])] * 2
    mel = ['F#5', 'E5', 'D5', 'B4', 'D5', 'E5', 'F#5', 'A5', 'G5', 'F#5', 'E5', 'D5', 'C#5', 'E5', 'A4', 'C#5']
    for r in range(reps):
        for b, (bass, ch) in enumerate(prog):
            base = (r * 8 + b) * 4; sw = (r * 8 + b) / (reps * 8)
            s.note(0, base, 3.8, bass, 50)
            for k, p in enumerate(ch * 2 + ch[:2]): s.note(0, base + k * 0.5, 1.0, p, 32 + (k % 3) * 3)
            s.note(0, base, 1.9, mel[(b * 2) % 16], 54); s.note(0, base + 2, 1.9, mel[(b * 2 + 1) % 16], 50)
            s.chord(1, base, 3.95, ch, int(24 + 30 * sw))
            if b % 4 == 0: s.note(2, base + 3, 0.9, mel[(b * 2) % 16], 34)
    return s

if __name__ == '__main__':
    if len(sys.argv) > 1 and 'main' in sys.argv[1]:
        render('E_sneak', cue_sneak()); render('F_warm_end', cue_warm())
        render('G_ghost_cabin', cue_ghost_cabin()); render('H_explainer', cue_explainer()); render('I_comedy', cue_comedy())
        render('J_tension', cue_tension()); render('K_tender', cue_tender()); render('L_emotional', cue_emotional()); raise SystemExit
    render('C_camp_bright', cue_camp()); render('D_title_sting', cue_title())
