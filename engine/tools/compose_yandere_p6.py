"""Cues for s83 Part 6 (2026-11-29) - reuses the Part 5 writers with new shapes.
  A_quirky : Sharpie + dance practice (bright pizz, slightly off)   B_board : the corkboard (creepy music box)
  C_bath   : the bathroom (awkward bassoon noodle)                   D_lib   : the library stare (held strings + heartbeat-ish pulse)
  E_night  : the gossip page + Theo's text (soft uneasy piano)
"""
import sys
from compose_music import render
from compose_yandere_p5 import cue_amazing, cue_stare, cue_lecture, cue_standoff, cue_button
from compose_yandere_p4 import cue_night
if __name__ == '__main__':
    render('A_quirky', cue_amazing(8)); render('B_board', cue_stare(4)); render('C_bath', cue_lecture(10))
    render('D_lib', cue_standoff(6)); render('E_night', cue_night(7)); render('F_button', cue_button(2))
