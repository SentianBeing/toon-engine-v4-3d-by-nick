# Episode data folders live in episodes/<Concept>/<episode>/ (organized 2026-11-30); old flat episodes/<episode>/ still works.
import os
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'episodes'))
def epd(name):
    d = os.path.join(ROOT, name)
    if os.path.exists(d): return d
    for c in sorted(os.listdir(ROOT)):
        p = os.path.join(ROOT, c, name)
        if os.path.exists(p): return p
    return d
