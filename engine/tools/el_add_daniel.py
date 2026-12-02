"""One-time setup: adds the house narrator 'Daniel - Warm, Mid baritone' (shared library voice) to YOUR ElevenLabs account
so tts_elevenlabs.py can use it, then prints your credits. Safe to re-run. Never prints the key.
usage: python tools/el_add_daniel.py"""
import json, os, sys, urllib.request, urllib.error, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from elkey import el_key; KEY = el_key()
DANIEL = 'rFhx8PVgXxOyaeAGq9fq'
def api(path, body=None):
    r = urllib.request.Request('https://api.elevenlabs.io' + path, data=json.dumps(body).encode() if body is not None else None,
                               headers={'xi-api-key': KEY, 'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=60))
try:
    v = api(f'/v1/voices/{DANIEL}'); print('Daniel is already usable on this account:', v.get('name'))
except urllib.error.HTTPError:
    hits = [v for v in api('/v1/shared-voices?' + urllib.parse.urlencode({'search': 'Daniel', 'page_size': 100}))['voices'] if v['voice_id'] == DANIEL]
    if not hits: sys.exit('Could not find the Daniel voice in the shared library. Add "Daniel - Warm, Mid baritone" on elevenlabs.io (Voices > Library) by hand.')
    api(f"/v1/voices/add/{hits[0]['public_owner_id']}/{DANIEL}", {'new_name': 'Daniel'}); print('Added Daniel to your voice library.')
s = api('/v1/user/subscription'); print(f"credits left: {s['character_limit'] - s['character_count']} of {s['character_limit']}")
