# python tools/grid_at.py <episode> <out.jpg> <cols> t1,t2,...   -> grid of the nearest stills (labelled)
import glob, re, sys
from PIL import Image, ImageDraw, ImageFont
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from eppath import epd, ROOT as EP_ROOT
ep, out, cols, ts = sys.argv[1], sys.argv[2], int(sys.argv[3]), [float(x) for x in sys.argv[4].split(',')]
d = epd(ep) + '/stills/'
allf = glob.glob(d + 'still_*.jpg'); tv = lambda f: float(re.findall(r'still_([\d.]+)s', f)[0])
fs = [min(allf, key=lambda f: abs(tv(f) - t)) for t in ts]
w, h = 512, 288; rows = (len(fs) + cols - 1) // cols
G = Image.new('RGB', (w * cols, h * rows)); D = ImageDraw.Draw(G); F = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 18)
for i, f in enumerate(fs):
    G.paste(Image.open(f).resize((w, h)), ((i % cols) * w, (i // cols) * h)); D.text(((i % cols) * w + 5, (i // cols) * h + 3), f'{tv(f):.2f}', fill=(255, 230, 0), font=F)
G.save(out); print(out)
