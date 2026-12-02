"""ElevenLabs account check: credits, models (cost multipliers), voices named 'Mark'. Never prints the key."""
import json, os, sys, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from elkey import el_key; KEY = el_key()   # env ELEVENLABS_API_KEY or a git-ignored key file
def get(path):
    r = urllib.request.Request('https://api.elevenlabs.io' + path, headers={'xi-api-key': KEY})
    return json.load(urllib.request.urlopen(r, timeout=30))
s = get('/v1/user/subscription')
print('tier', s.get('tier'), '| used', s.get('character_count'), '/', s.get('character_limit'), '| reset', s.get('next_character_count_reset_unix'))
for m in get('/v1/models'):
    if not m.get('can_do_text_to_speech'): continue
    print(f"{m['model_id']:28s} {m.get('name','')[:34]:34s} rates={m.get('model_rates')} maxchars={m.get('maximum_text_length_per_request')}")
v = get('/v1/voices?show_legacy=true')
for x in v['voices']:
    if 'mark' in x['name'].lower() or len(sys.argv) > 1: print('MYVOICE', x['voice_id'], x['name'], x.get('category'))
sh = get('/v1/shared-voices?search=Mark&page_size=15')
for x in sh.get('voices', []): print('SHARED', x['voice_id'], x['public_owner_id'][:6], '|', x['name'][:50], '|', x.get('accent'), x.get('age'), x.get('use_case'), x.get('cloned_by_count'))
