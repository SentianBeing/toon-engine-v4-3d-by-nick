# Builds labelled preview sheets from previews/raw into previews/
import os, glob
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
RAW = os.path.join(ROOT, 'previews', 'raw')
OUT = os.path.join(ROOT, 'previews')
REF = os.path.join(ROOT, 'analysis')
F = lambda s: ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', s)
BG = (24, 28, 44)

def load(p, h=None, w=None):
    im = Image.open(p).convert('RGBA')
    if h: im = im.resize((int(im.width * h / im.height), h), Image.LANCZOS)
    if w: im = im.resize((w, int(im.height * w / im.width)), Image.LANCZOS)
    return im

def sheet(title, rows, out, pad=24):
    """rows: list of (row_label, [(img_path_or_Image, caption), ...], height)"""
    built = []
    for label, items, h in rows:
        ims = [(load(p, h=h) if isinstance(p, str) else p, c) for p, c in items]
        w = sum(i.width for i, _ in ims) + pad * (len(ims) - 1)
        built.append((label, ims, h, w))
    W = max(b[3] for b in built) + pad * 2
    H = 110 + sum(h + 90 for _, _, h, _ in built) + pad
    img = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(img)
    d.text((pad, 28), title, font=F(46), fill=(255, 255, 255))
    y = 110
    for label, ims, h, _ in built:
        d.text((pad, y), label, font=F(28), fill=(255, 204, 80)); y += 44
        x = pad
        for im, cap in ims:
            if im.mode == 'RGBA':
                bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = bg
            img.paste(im.convert('RGB'), (x, y))
            if cap: d.text((x + 6, y + h + 4), cap, font=F(20), fill=(200, 210, 230))
            x += im.width + pad
        y += h + 46
    img.save(os.path.join(OUT, out)); print('wrote', out, img.size)

R = lambda n: os.path.join(RAW, n + '.png')
views = ['front', 'three_quarter', 'side', 'back']

sheet('Character Turnaround: Nerd (MC) & Head Cheerleader', [
    ('NERD: beanie, no hair, hoodie, baggy trousers', [(R(f'nerd_turn_{v}'), v.replace('_', ' ')) for v in views], 760),
    ('HEAD CHEERLEADER: long two-tone hair, bangs, ahoge, headband', [(R(f'cheerleader_turn_{v}'), v.replace('_', ' ')) for v in views], 760),
], '01_turnaround.png')

sheet('Rig: 18 joints (gold = joint, red = root/hips, cyan = bones)', [
    ('Skeleton overlay: rest pose (front) and walk pose (side)', [
        (R('nerd_skeleton_front'), 'nerd front'), (R('nerd_skeleton_side'), 'nerd walk side'),
        (R('cheerleader_skeleton_front'), 'cheerleader front'), (R('cheerleader_skeleton_side'), 'cheerleader walk side')], 760),
], '02_rig_joints.png')

exprs = ['neutral', 'smile', 'happy', 'nervous', 'shocked', 'scream', 'sad', 'angry', 'smug', 'blush', 'kiss', 'sweat']
sheet('2D Face Expressions on the 3D head', [
    ('Nerd', [(R(f'nerd_expr_{e}'), e) for e in exprs[:6]], 330),
    ('', [(R(f'nerd_expr_{e}'), e) for e in exprs[6:]], 330),
    ('Head Cheerleader', [(R(f'cheerleader_expr_{e}'), e) for e in exprs[:6]], 330),
    ('', [(R(f'cheerleader_expr_{e}'), e) for e in exprs[6:]], 330),
], '03_expressions_3d.png')

FD = os.path.join(RAW, 'faces')
def crop_face(p):
    im = load(p); return im.crop((180, 300, 844, 760))  # feature area of the 1024 face texture
fnames = exprs + ['talk_M', 'talk_A', 'talk_E', 'talk_O']
sheet('Raw 2D face textures (layered: eyes + brows + mouth + blush + extras)', [
    ('Nerd: ring eyes with red iris', [(crop_face(os.path.join(FD, f'nerd_{e}.png')).resize((240, 166)), e) for e in fnames[:8]], 166),
    ('', [(crop_face(os.path.join(FD, f'nerd_{e}.png')).resize((240, 166)), e) for e in fnames[8:]], 166),
    ('Cheerleader: anime eyes, lashes, blush', [(crop_face(os.path.join(FD, f'cheerleader_{e}.png')).resize((240, 166)), e) for e in fnames[:8]], 166),
    ('', [(crop_face(os.path.join(FD, f'cheerleader_{e}.png')).resize((240, 166)), e) for e in fnames[8:]], 166),
], '04_face_textures_2d.png')

sheet('Head & Hair details', [
    ('Cheerleader hair: spiky bangs, side locks, dark-red underlayer, ahoge, navy headband', [
        (R('cheerleader_head_front'), 'front'), (R('cheerleader_head_34'), '3/4'), (R('cheerleader_head_back34'), 'back 3/4')], 600),
    ('Nerd: ribbed beanie with folded cuff (no hair)', [
        (R('nerd_head_front'), 'front'), (R('nerd_head_34'), '3/4'), (R('nerd_head_back34'), 'back 3/4')], 600),
], '05_hair_head_details.png')

poses = ['wave', 'cheer', 'shy', 'shrug', 'point', 'hug', 'walkA', 'facepalm']
sheet('Pose library (shared rig, works on any character)', [
    ('Nerd', [(R(f'nerd_pose_{p}'), p) for p in poses], 520),
    ('Head Cheerleader', [(R(f'cheerleader_pose_{p}'), p) for p in poses], 520),
], '06_poses.png')

sheet('In-context: night stadium look (Dutch angle, colour fringing, vignette)', [
    ('', [(R('hero_duo_night'), 'duo'), (R('hero_kiss_night'), 'kiss')], 560),
    ('', [(R('hero_cheer_closeup_night'), 'cheerleader close-up'), (R('hero_nerd_closeup_night'), 'nerd close-up')], 560),
], '07_hero_night.png')

# Reference vs engine
sheet('Reference (left) vs Toon Engine v4 (right)', [
    ('Head cheerleader', [(os.path.join(REF, 'closeups', 'head_cheerleader_face_hair.png'), 'reference'), (R('hero_cheer_closeup_night'), 'engine')], 560),
    ('Nerd', [(os.path.join(REF, 'closeups', 'nerd_face_hat_hair.png'), 'reference'), (R('hero_nerd_closeup_night'), 'engine')], 560),
    ('Full body', [(os.path.join(REF, 'closeups', 'cheerleader_fullbody_shoes_socks.png'), 'reference'), (R('cheerleader_turn_three_quarter'), 'engine'),
                   (os.path.join(REF, 'key_frames', 't_8.0s.png'), 'reference'), (R('hero_duo_night'), 'engine')], 560),
], '00_reference_vs_engine.png')
