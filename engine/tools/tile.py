# usage: python tools/tile.py out.png img1 img2 ... [--h 700]
import sys
from PIL import Image
args=sys.argv[1:]; H=700
if '--h' in args: i=args.index('--h'); H=int(args[i+1]); del args[i:i+2]
out=args[0]; ims=[Image.open(p).convert('RGB') for p in args[1:]]
ims=[im.resize((int(im.width*H/im.height),H)) for im in ims]
c=Image.new('RGB',(sum(i.width for i in ims),H),'white'); x=0
for im in ims: c.paste(im,(x,0)); x+=im.width
c.save(out)
