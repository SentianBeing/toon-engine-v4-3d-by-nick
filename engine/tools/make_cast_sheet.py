"""Lay out previews/cast/*.png into a labelled character sheet + a lineup height chart.
usage: python tools/make_cast_sheet.py  -> previews/12_cast_sheet.png, previews/13_cast_lineup.png"""
import json, os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.join(HERE, '..', '..', 'previews', 'cast')
OUT = os.path.join(HERE, '..', '..', 'previews')
meta = json.load(open(os.path.join(D, 'meta.json')))
NAMES = {'nerd': ('You', 'orange-hoodie artist, "Kyle"'), 'cheerleader_casual': ('Zoe Park', 'the ghost'), 'nina': ('Nina Alvarez', 'film club (bestie rig)')}
order = ['nerd', 'mcGlow', 'cheerleader_casual', 'nina', 'priya', 'theo', 'brandon', 'chloe', 'gupta', 'mom', 'grandma', 'priest', 'pizza', 'mcMom', 'sister', 'barber', 'lunchLady', 'franklin', 'rival', 'girlBlonde', 'girlVend', 'girlLocker']
order = [o for o in order if os.path.exists(os.path.join(D, f'{o}_front.png'))]

def font(sz, bold=True):
    for f in (['C:/Windows/Fonts/arialbd.ttf'] if bold else []) + ['C:/Windows/Fonts/arial.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f, sz)
    return ImageFont.load_default()

def crop(im):  # trim the empty backdrop above/below
    w, h = im.size; return im.crop((w * 0.12, h * 0.08, w * 0.88, h * 0.92))

cw, ch, fw = 230, 360, 150
cols = 3
cell_w, cell_h = cw * 3 + fw * 2 + 30, ch + 70
sheet = Image.new('RGB', (cell_w * cols, cell_h * ((len(order) + cols - 1) // cols) + 90), '#f3f1ec')
dr = ImageDraw.Draw(sheet)
dr.text((30, 22), 'What If Your Crush Became a Ghost - cast sheet', font=font(44), fill='#1b2142')
for i, k in enumerate(order):
    x0, y0 = (i % cols) * cell_w, 90 + (i // cols) * cell_h
    for j, v in enumerate(['front', 'q34', 'back']):
        sheet.paste(crop(Image.open(os.path.join(D, f'{k}_{v}.png'))).resize((cw, ch)), (x0 + j * cw, y0))
    for j, e in enumerate(['neutral', 'sad', 'angry', 'shocked']):
        p = os.path.join(D, f'{k}_face_{e}.png')
        if os.path.exists(p): sheet.paste(Image.open(p).crop((110, 120, 590, 600)).resize((fw - 4, (ch - 10) // 2 - 4)), (x0 + 3 * cw + (j % 2) * fw, y0 + (j // 2) * ((ch - 10) // 2)))
    n, r = NAMES.get(k, (meta[k].get('name') or k, meta[k].get('role') or ''))
    dr.text((x0 + 12, y0 + ch + 8), n, font=font(28), fill='#1b2142')
    dr.text((x0 + 12, y0 + ch + 40), f"{r}   |   height {meta[k]['height']}", font=font(18, False), fill='#555a6e')
sheet.save(os.path.join(OUT, '12_cast_sheet.png'))

# lineup: everyone side by side at true scale
order2 = sorted(order, key=lambda k: -meta[k]['height'])
H = 900; px_per_unit = 190
line = Image.new('RGB', (150 * len(order2) + 120, H + 120), '#e9ecf2'); dl = ImageDraw.Draw(line)
for u in range(0, 5): y = H - u * px_per_unit; dl.line((60, y, line.width, y), fill='#c4c9d6', width=2); dl.text((10, y - 12), str(u), font=font(20), fill='#7a8094')
for i, k in enumerate(order2):
    im = Image.open(os.path.join(D, f'{k}_front.png')).convert('RGB'); w, h = im.size
    # the render frames 0..4.6 units vertically around y=2.3 (fov 21 @ dist 15.5) -> scale so 1 unit = px_per_unit
    vis = 2 * 15.5 * 0.18534; scale = px_per_unit * vis / h
    im = im.resize((int(w * scale), int(h * scale)))
    cx = 120 + i * 150; top = H - int((2.3 + vis / 2) * px_per_unit)
    mask = Image.new('L', im.size, 255)
    line.paste(im.crop((im.width // 2 - 75, 0, im.width // 2 + 75, im.height)), (cx - 75, top))
    n = NAMES.get(k, (meta[k].get('name') or k,))[0]
    dl.text((cx - 70, H + 20), n[:14], font=font(20), fill='#1b2142')
line.save(os.path.join(OUT, '13_cast_lineup.png'))
print('wrote 12_cast_sheet.png, 13_cast_lineup.png')
