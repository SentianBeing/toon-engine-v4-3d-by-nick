"""ElevenLabs key loader (never prints the key). Order: env ELEVENLABS_API_KEY -> engine/Elevenlabs_new_key.txt -> engine/elevenlabs_key.txt.
EL_KEY=old forces elevenlabs_key.txt. Key files are git-ignored: each person keeps their OWN key locally."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ENG = os.path.join(HERE, '..')
def el_key():
    if os.environ.get('ELEVENLABS_API_KEY') and os.environ.get('EL_KEY') != 'old': return os.environ['ELEVENLABS_API_KEY'].strip()
    files = ['elevenlabs_key.txt'] if os.environ.get('EL_KEY') == 'old' else ['Elevenlabs_new_key.txt', 'elevenlabs_key.txt']
    for f in files:
        p = os.path.join(ENG, f)
        if os.path.exists(p) and open(p, encoding='utf-8').read().strip(): return open(p, encoding='utf-8').read().strip()
    sys.exit('No ElevenLabs key. Put your key in engine/elevenlabs_key.txt (one line) or set ELEVENLABS_API_KEY. See SETUP.md.')
