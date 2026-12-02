"""Mixkit SFX library helper (free licence, commercial/YouTube use OK, no attribution needed).
  python tools/sfx_mixkit.py search "crying" "gasp" ...   -> lists id | title | tags
  python tools/sfx_mixkit.py get 1573 504 ...             -> downloads full WAVs to assets/sfx/mixkit/<id>.wav
Mixkit's robots.txt allows crawling; we only fetch public search pages and the asset files.
"""
import html, json, os, re, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'assets', 'sfx', 'mixkit')
INDEX = os.path.join(OUT, 'index.json')
UA = {'User-Agent': 'Mozilla/5.0 (toon-engine sfx fetch)'}

def fetch(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()

def search(q, pages=1):
    out = []
    for pg in range(1, pages + 1):
        url = f"https://mixkit.co/free-sound-effects/discover/{urllib.parse.quote(q.replace(' ', '-'))}/?page={pg}"
        try: h = fetch(url).decode('utf-8', 'ignore')
        except Exception as e: print('  !', e); break
        for blk in h.split('data-test-id="audio-player"')[1:]:
            m = re.search(r'item-id-value="(\d+)"', blk); t = re.search(r'item-grid-card__title">\s*([^<]+?)\s*</h2>', blk)
            tags = re.findall(r'meta-links__link"[^>]*>([^<]+)</a>', blk)
            if m and t: out.append((int(m.group(1)), html.unescape(t.group(1)), tags[:4]))
        time.sleep(0.6)
    return out

def get(ids):
    os.makedirs(OUT, exist_ok=True)
    idx = json.load(open(INDEX)) if os.path.exists(INDEX) else {}
    for i in ids:
        have = [f for f in (f'{i}.wav', f'{i}.mp3') if os.path.exists(os.path.join(OUT, f))]
        if not have:
            for ext, url in (('wav', f'https://assets.mixkit.co/active_storage/sfx/{i}/{i}.wav'), ('mp3', f'https://assets.mixkit.co/active_storage/sfx/{i}/{i}.mp3'),
                             ('mp3', f'https://assets.mixkit.co/active_storage/sfx/{i}/{i}-preview.mp3')):
                try: b = fetch(url)
                except Exception: continue
                ok = b[:4] == b'RIFF' if ext == 'wav' else (b[:3] == b'ID3' or b[:2] in (b'\xff\xfb', b'\xff\xf3', b'\xff\xf2'))
                if ok: open(os.path.join(OUT, f'{i}.{ext}'), 'wb').write(b); have = [f'{i}.{ext}']; break
            time.sleep(0.4)
        if not have: print('FAILED', i); continue
        if os.path.exists(os.path.join(OUT, f'{i}.wav')) and open(os.path.join(OUT, f'{i}.wav'), 'rb').read(4) != b'RIFF': os.remove(os.path.join(OUT, f'{i}.wav')); print('bad', i); continue
        idx.setdefault(str(i), {'source': f'https://mixkit.co (sfx {i})', 'license': 'Mixkit Sound Effects Free License'})
        print('ok', have[0], os.path.getsize(os.path.join(OUT, have[0])) // 1024, 'KB')
    json.dump(idx, open(INDEX, 'w'), indent=1)

if __name__ == '__main__':
    cmd, *rest = sys.argv[1:]
    if cmd == 'search':
        for q in rest:
            print('##', q)
            for i, t, tags in search(q): print(f'  {i:5d} | {t[:60]:60s} | {", ".join(tags)}')
    elif cmd == 'get': get([int(x) for x in rest])
