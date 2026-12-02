"""Openverse audio helper (free CC audio search: Freesound, Jamendo, ccMixter, ...). Commercial-safe licences only (CC0 / CC-BY).
  python tools/openverse.py search "tense suspense" --cat music --n 12
  python tools/openverse.py get <id> [<id> ...]      -> assets/ov/<id>.<ext> + index.json (title, creator, licence, landing url)
  python tools/openverse.py credits                   -> CC-BY credit lines for the YouTube description
"""
import json, os, sys, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'assets', 'ov'); os.makedirs(OUT, exist_ok=True)
IDX = os.path.join(OUT, 'index.json'); API = 'https://api.openverse.org/v1/audio/'
UA = {'User-Agent': 'toon-engine-audio/1.0'}

def _get(url):
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40))

def search(q, cat=None, n=12, min_s=None, max_s=None):
    p = {'q': q, 'license': 'cc0,by', 'page_size': max(n * 2, 20)}
    if cat: p['category'] = cat
    d = _get(API + '?' + urllib.parse.urlencode(p)); out = []
    for r in d.get('results', []):
        dur = (r.get('duration') or 0) / 1000
        if min_s and dur < min_s: continue
        if max_s and dur > max_s: continue
        out.append({'id': r['id'], 'title': r['title'], 'dur': round(dur, 1), 'license': r['license'], 'creator': r.get('creator'), 'source': r.get('source'), 'cat': r.get('category'), 'url': r['url'], 'land': r.get('foreign_landing_url'), 'ext': (r.get('filetype') or 'mp3')})
    return out[:n]

def get(ids):
    idx = json.load(open(IDX, encoding='utf-8')) if os.path.exists(IDX) else {}
    for i in ids:
        r = _get(API + i + '/'); ext = (r.get('filetype') or 'mp3').replace('mp32', 'mp3'); dst = os.path.join(OUT, f'{i}.{ext}')
        if not os.path.exists(dst):
            data = urllib.request.urlopen(urllib.request.Request(r['url'], headers=UA), timeout=120).read(); open(dst, 'wb').write(data)
        idx[i] = {'file': os.path.basename(dst), 'title': r['title'], 'creator': r.get('creator'), 'license': r['license'], 'license_version': r.get('license_version'), 'landing': r.get('foreign_landing_url'), 'source': r.get('source')}
        print('ok', i, os.path.basename(dst), r['license'], r['title'][:50])
    json.dump(idx, open(IDX, 'w', encoding='utf-8'), indent=1)

def credits():
    idx = json.load(open(IDX, encoding='utf-8'))
    for i, r in idx.items():
        if r['license'] != 'cc0': print(f"\"{r['title']}\" by {r['creator']} ({r['source']}) - CC {r['license'].upper()} {r.get('license_version') or ''} - {r['landing']}")

if __name__ == '__main__':
    cmd, *rest = sys.argv[1:]
    if cmd == 'search':
        q = rest[0]; cat = rest[rest.index('--cat') + 1] if '--cat' in rest else None; n = int(rest[rest.index('--n') + 1]) if '--n' in rest else 12
        mn = float(rest[rest.index('--min') + 1]) if '--min' in rest else None; mx = float(rest[rest.index('--max') + 1]) if '--max' in rest else None
        for r in search(q, cat, n, mn, mx): print(f"{r['id']} | {r['dur']:6.1f}s | {r['license']:4s} | {r['source']:10s} | {r['title'][:60]}")
    elif cmd == 'get': get(rest)
    elif cmd == 'credits': credits()
