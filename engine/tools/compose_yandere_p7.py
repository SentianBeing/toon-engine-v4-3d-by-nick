"""Cues for s83 Part 7 (2026-11-29), reusing earlier writers: A_little (cheery/odd lunch pizz), B_eve (music-box waltz),
C_stare (the "Stay." dread), D_bright (snap back to bubbly), E_night (the 2 AM drone for her mom's call + the couch)."""
from compose_music import render
from compose_yandere_p5 import cue_lunch, cue_stare, cue_amazing
from compose_yandere_p4 import cue_feed
from compose_yandere_p3 import cue_2am
if __name__ == '__main__':
    render('A_little', cue_lunch(8)); render('B_eve', cue_feed(8)); render('C_stare', cue_stare(4)); render('D_bright', cue_amazing(3)); render('E_night', cue_2am(10))
