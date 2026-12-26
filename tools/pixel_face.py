"""Lily's pixel-art face: big cartoon eyes on a coarse grid. Used by build_rider_sheet.py; run alone to repaint the expressions.

Shapes are drawn large in flat colours, then every grid cell takes the colour that fills most of it, so nothing blurs.
Units: mm from the midline (her left is +), mm above 1.58 m.
"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw

GRID = (64, 80)          # cells across and up the 200 x 250 mm face picture
SUB, UP = 16, 9          # drawing detail per cell, pixels per cell in the saved file
C = dict(skin='d3a084', shade='bd8a6e', light='e0b397', blush='e08f80', lid='edc6b8', ink='1b1216', white='fbf6f2', dim='d5cfdb',
         rim='3a2119', iris='7a4a2c', glow='c98a4a', pupil='170d0c', brow='3a2520', lip='b0584f', mouth='5a1f24', tongue='d9736c', nose='a56d55', star='ffe9a0', heart='e2476b', tear='8fd0ee', frost='9fb9d6')
EXPRESSIONS = {   # lid: how open (her left, her right). brow: (raise mm, tilt: + worried, - determined)
    'neutral': dict(),
    'blink': dict(lid=(0, 0)),
    'focus': dict(lid=(.72, .72), brow=((-7, -7), (-7, -7)), mouth='set'),
    'happy': dict(brow=((3, 1), (3, 1)), mouth='grin', blush=1),
    'joy': dict(lid=(-1, -1), brow=((5, 2), (5, 2)), mouth='laugh', blush=1),
    'whoa': dict(lid=(1.1, 1.1), brow=((9, 3), (9, 3)), mouth='open', small=1),
    'grimace': dict(lid=(0, .7), brow=((-6, -5), (3, 7)), mouth='grit'),
    'talk': dict(mouth='talk'),
    # Lily in the lab
    'content': dict(lid=(.74, .74), brow=((2, 1), (2, 1)), mouth='smirk'),   # how she looks when nothing is going on
    'bored': dict(lid=(.60, .60), brow=((-3, 1), (-3, 1)), mouth='flat'),
    'smug': dict(lid=(.68, .62), brow=((9, 0), (-4, -3)), mouth='smirk'),
    'eyeroll': dict(lid=(.74, .74), brow=((2, 3), (2, 3)), mouth='flat', gaze=(6, 13)),
    'drawl': dict(lid=(.62, .62), brow=((-1, 0), (-1, 0)), mouth='talk'),
    'angry': dict(lid=(.66, .66), brow=((-8, -15), (-8, -15)), mouth='frown', blush=1),
    'wink': dict(lid=(-1, .95), brow=((-3, 0), (6, 0)), mouth='smirk', blush=1),
    # and when something really happens
    'sparkle': dict(lid=(1.06, 1.06), brow=((8, 2), (8, 2)), mouth='laugh', blush=1, eyes='star'),
    'hearts': dict(lid=(1.02, 1.02), brow=((7, 3), (7, 3)), mouth='grin', blush=1, eyes='heart'),
    'shock': dict(lid=(1.1, 1.1), brow=((12, 6), (12, 6)), mouth='wail', eyes='dot'),
    'dizzy': dict(lid=(1.02, 1.02), brow=((2, 9), (8, 5)), mouth='wavy', eyes='swirl'),
    'squee': dict(lid=(0, 0), brow=((5, -3), (5, -3)), mouth='laugh', blush=1, eyes='tight'),
    'teary': dict(lid=(.88, .88), brow=((4, 12), (4, 12)), mouth='wavy', blush=1, eyes='wet'),
    'puff': dict(lid=(.7, .7), brow=((-6, -11), (-6, -11)), mouth='tiny', blush=1, cheeks='puff'),
    'tongue': dict(lid=(.95, -1), brow=((7, 0), (-2, 0)), mouth='tongue', blush=1),
    'proud': dict(lid=(-1, -1), brow=((9, -3), (9, -3)), mouth='cat', blush=1),
    'cold': dict(lid=(.62, .62), brow=((2, 9), (2, 9)), mouth='chatter', cheeks='cold'),
    'sleepy': dict(lid=(.42, .42), brow=((3, 4), (3, 4)), mouth='yawn'),
    'fierce': dict(lid=(.8, .8), brow=((-7, -12), (-7, -12)), mouth='fang'),
    'sideeye': dict(lid=(.6, .6), brow=((-2, -2), (6, 2)), mouth='flat', gaze=(9, 0)),
    # only with Sussy on: a few glasses, the morning after, and no manners at all
    'tipsy': dict(lid=(.62, .42), brow=((8, 5), (1, 6)), mouth='woozy', blush=2),
    'hiccup': dict(lid=(1.02, .8), brow=((11, 5), (8, 6)), mouth='hic', blush=2, small=1),
    'hungover': dict(lid=(.34, .28), brow=((-3, 8), (-5, -4)), mouth='wavy', cheeks='bags', small=1),
    'glare': dict(lid=(.46, .46), brow=((-9, -2), (-9, -2)), mouth='set', small=1),
    'swear': dict(lid=(.8, .8), brow=((-8, -15), (-8, -15)), mouth='shout', blush=1, small=1),
    'cackle': dict(lid=(-1, -1), brow=((4, -12), (4, -12)), mouth='evil', blush=1),
    'raspberry': dict(lid=(0, 0), brow=((4, -4), (4, -4)), mouth='bleh', blush=1, eyes='tight'),
    'sneer': dict(lid=(.5, .74), brow=((-8, -6), (10, -4)), mouth='sneer'),
}

def paint(path, lid=(.95, .95), brow=((0, 0), (0, 0)), mouth='soft', blush=0, small=0, gaze=(0, 0), eyes='', cheeks=''):
    w, h = GRID[0] * SUB, GRID[1] * SUB; k = w / 200
    img = Image.new('RGB', (w, h), '#' + C['skin']); d = ImageDraw.Draw(img)
    P = lambda p: (w / 2 + p[0] * k, h - p[1] * k)
    poly = lambda pts, c: d.polygon([P(p) for p in pts], fill='#' + C[c])
    ell = lambda x, z, a, b, n=48: [(x + a * math.cos(t * 2 * math.pi / n), z + b * math.sin(t * 2 * math.pi / n)) for t in range(n)]
    def line(pts, c, wd):
        d.line([P(p) for p in pts], fill='#' + C[c], width=int(wd * k), joint='curve')
        for p in pts: x, y = P(p); r = wd * k / 2; d.ellipse((x - r, y - r, x + r, y + r), fill='#' + C[c])
    arc = lambda x, z, a, b, t0, t1, n=16: [(x + a * math.cos(math.radians(t0 + (t1 - t0) * i / n)), z + b * math.sin(math.radians(t0 + (t1 - t0) * i / n))) for i in range(n + 1)]

    # flat planes: jaw and temples in shade, blush on the cheeks
    for g in (1, -1):
        poly([(g * x, z) for x, z in ((100, 0), (100, 250), (84, 250), (80, 130), (76, 88), (56, 44), (30, 18), (0, 12), (0, 0))], 'shade')
        poly(ell(g * 53, 66, 13, 6.5), 'blush')
        if blush: poly(ell(g * 53, 66, 16, 9), 'blush')
        if blush == 2: poly(ell(g * 47, 68, 25, 12), 'blush')

    X, Z, A, B = 39, 108, 23.5, 33                                    # eye centre and half size
    for g, op, (lift, tilt) in ((1, lid[0], brow[0]), (-1, lid[1], brow[1])):
        m = lambda pts: [(g * (X + x), Z + z) for x, z in pts]        # x runs outward
        poly(m(ell(1, 9 if op > 0 else 2, A + 4, B + 3 if op > 0 else 22)), 'lid')            # eyeshadow above ...
        poly(m([(-32, -40), (40, -40), (40, -2), (-32, -2)]), 'skin') if op > 0 else poly(m([(-32, -40), (40, -40), (40, -12), (-32, -12)]), 'skin')
        poly(ell(g * 47, 68, 25, 12) if blush == 2 else ell(g * 53, 66, 16, 9) if blush else ell(g * 53, 66, 13, 6.5), 'blush')
        if cheeks == 'bags': line(arc(g * 40, 80, 19, 8, 200, 340), 'nose', 3.2)
        if cheeks == 'puff': poly(ell(g * 47, 57, 21, 16), 'light'); poly(ell(g * 50, 61, 14, 8), 'blush'); line(arc(g * 47, 57, 21, 16, *((-100, 10) if g > 0 else (170, 280))), 'nose', 2.6)
        if cheeks == 'cold':
            for x in (45, 53, 61): line([(g * x + 2, 71), (g * x - 2, 60)], 'frost', 2.6)
        if eyes == 'tight':                                           # squeezed shut: > <
            for z1 in (15, -17): line(m([(21, z1), (-15, -1)]), 'ink', 6)
        elif op <= 0:
            s = 1 if op < 0 else -1                                   # shut: arched up when smiling, hanging down in a blink
            c = arc(1, -14 if s > 0 else 4, 24, 17, 170, 10) if s > 0 else arc(1, 0, 24, 15, 190, 350)
            line(m(c), 'ink', 5.6)
            tip = c[-1]
            for (x, z), (a, b) in (((tip[0], tip[1]), (12, 5)), ((tip[0] - 5, tip[1] + (7 if s > 0 else -6)), (11, 9 if s > 0 else -4))): line(m([(x, z), (x + a, z + b)]), 'ink', 3.6)
        else:
            top = Z + B * (2 * min(op, 1.1) - 1)                      # the upper lid comes down as the eye narrows
            eye = Image.new('L', (w, h), 0); ed = ImageDraw.Draw(eye)
            ed.polygon([P(p) for p in m(ell(0, 0, A, B * max(1, op)))], fill=255)
            if op < .99:                                              # a curved lid, a little lower toward the nose
                a, b = A + 7, 26; lidline = arc(2, top - Z - b, a, b, 158, 26)
                cover = Image.new('L', (w, h), 0); ImageDraw.Draw(cover).polygon([P(p) for p in m(lidline + [(60, -80), (-60, -80)])], fill=255)
                eye = Image.fromarray(np.minimum(np.asarray(eye), np.asarray(cover)))
            layer = Image.new('RGB', (w, h), '#' + C['white']); keep = d; d = ImageDraw.Draw(layer)
            poly([(g * (X - 40), top - 9), (g * X, top - 7), (g * (X + 40), top - 9), (g * (X + 40), 250), (g * (X - 40), 250)], 'dim')
            ix, iz, r = g * (X - 2.5) + gaze[0], Z - 1.5 + gaze[1], .8 if small else 1
            poly(ell(ix, iz, 18 * r, 33 * r), 'rim'); poly(ell(ix, iz, 14.8 * r, 29.5 * r), 'iris')
            poly(ell(ix, iz - 15 * r, 11 * r, 11 * r), 'glow'); poly(ell(ix, iz + 2, 9.4 * r, 15.5 * r), 'pupil')
            poly(ell(ix - 6 * r, min(iz + 12 * r, top - 14), 6.4, 7.4), 'white'); poly(ell(ix + 7 * r, iz - 12 * r, 3.3, 3.6), 'white')   # both lights from the same side
            star = lambda x, z, r, c: poly([(x + (r if i % 2 == 0 else r * .3) * math.sin(i * math.pi / 4), z + (r if i % 2 == 0 else r * .3) * 1.25 * math.cos(i * math.pi / 4)) for i in range(8)], c)
            if eyes == 'star': poly(ell(ix, iz - 13, 12.5, 14), 'glow'); star(ix - 3, iz + 9, 15, 'white'); star(ix + 6.5, iz - 15, 8, 'star')
            if eyes in ('heart', 'dot', 'swirl'): poly(ell(g * X, Z, 60, 60), 'white')
            if eyes == 'heart':
                z = Z + 1; poly([(g * X + 1.12 * 16 * math.sin(t) ** 3, z + 1.25 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in [i * math.pi / 24 for i in range(48)]], 'heart'); poly(ell(g * X - 7, z + 7, 3.8, 4.2), 'white')
            if eyes == 'dot': poly(ell(g * (X - 2), Z, 6.6, 9), 'rim'); poly(ell(g * (X - 2) - 2, Z + 3, 2.4, 2.8), 'white')
            if eyes == 'swirl': line([(g * X + g * t * 2.05 * math.cos(t * 1.32), Z + t * 2.75 * math.sin(t * 1.32)) for t in [i * .22 for i in range(45)]], 'rim', 3.9)
            if eyes == 'wet': poly(ell(g * X, Z - 27, 21, 9), 'tear'); poly(ell(ix - 5, iz + 7, 7.5, 8.5), 'white'); poly(ell(ix + 7, iz - 9, 5, 5.4), 'white')
            d = keep; img.paste(layer, (0, 0), eye)
            # upper lashes: a heavy line that thickens outward into three spikes
            if op > .99: rim = arc(0, 0, A + .5, B * max(1, op) + .5, 168, 12)
            else: rim = [q for q in lidline if abs(q[0]) < A + 3]
            line(m(rim[:len(rim) // 2 + 1]), 'ink', 5.2); line(m(rim[len(rim) // 2:]), 'ink', 9)
            n = len(rim) - 1
            for f, a, b in ((1, 15, 3), (.87, 15, 10), (.72, 10, 13)):
                x, z = rim[round(n * f)]; poly(m([(x - 3, z - 3.4), (x + 1, z + 4.4), (x + a, z + b)]), 'ink'); line(m([(x, z), (x + a * .8, z + b * .8)]), 'ink', 3.3)
            low = arc(0, 0, A, B, -62, -8)
            line(m(low), 'ink', 2.9)
            for t in (-26, -46): x, z = A * math.cos(math.radians(t)), B * math.sin(math.radians(t)); line(m([(x, z), (x + 6.5, z - 5)]), 'ink', 2.7)
        if eyes == 'wet' and g > 0: x, z = g * (X + 11), Z - 39; poly(ell(x, z, 5.2, 6.4), 'tear'); poly([(x - 4.6, z + 2), (x, z + 13), (x + 4.6, z + 2)], 'tear')
        # thin arched brow
        bx = [(-15, 41), (-4, 46), (9, 47.5), (22, 42.5)]
        line(m([(x, z + lift + 3 - tilt * (x - 4) / 24) for x, z in bx]), 'brow', 3.7)

    if blush == 2: poly(ell(0, 71, 13, 6), 'blush')
    line([(-1.5, 72), (2.5, 69.5)], 'nose', 2.9)                      # a dab of a nose
    smile = lambda a, z, dip: [(x * a / 10, z + dip * (x * x / 100 - 1)) for x in range(-10, 11, 2)]
    if mouth == 'soft': line(smile(15, 53, 5.5), 'lip', 3.6)
    elif mouth == 'set': line([(-11, 50), (11, 50)], 'lip', 3)
    elif mouth == 'flat': line([(-10, 48.5), (0, 51), (10, 49.5)], 'lip', 3.4)
    elif mouth == 'frown': line(smile(12, 48, -5.5), 'lip', 3.6)
    elif mouth == 'smirk': line([(-10, 50), (-2, 48.5), (7, 50), (15, 56)], 'lip', 3)
    elif mouth == 'grit':
        poly([(-16, 55), (16, 55), (14, 43), (-14, 43)], 'ink'); poly([(-13, 52.5), (13, 52.5), (11, 45.5), (-11, 45.5)], 'white')
    elif mouth == 'wavy': line([(-14, 48), (-9, 52), (-4, 48), (1, 52), (6, 48), (11, 52), (14, 49)], 'lip', 3.2)
    elif mouth == 'tiny': line([(-5, 47.5), (0, 51.5), (5, 47.5)], 'lip', 3.6)
    elif mouth == 'cat': line([(-15, 55), (-11, 50), (-5, 49.5), (0, 54), (5, 49.5), (11, 50), (15, 55)], 'lip', 3.4)
    elif mouth == 'tongue': line(smile(15, 54, 5), 'lip', 3.4); poly(ell(5, 43, 7.4, 8.5), 'lip'); poly(ell(5, 43.6, 5.4, 6.6), 'tongue'); line([(5, 48), (5, 42)], 'lip', 1.8)
    elif mouth == 'chatter':
        poly([(-16, 55), (16, 55), (15, 42), (-15, 42)], 'ink'); poly([(-13, 52.5), (13, 52.5), (12, 44.5), (-12, 44.5)], 'white'); line([(-12, 48), (-8, 50.5), (-4, 46.5), (0, 50.5), (4, 46.5), (8, 50.5), (12, 48)], 'ink', 2)
    elif mouth == 'woozy': poly([(-15, 50), (-7, 53), (2, 51), (12, 55), (16, 58), (9, 45), (-2, 42), (-10, 45)], 'lip'); poly([(-11, 49.5), (-6, 50.6), (2, 48.6), (11, 52), (6, 46.4), (-2, 44.6), (-8, 46.6)], 'mouth')
    elif mouth == 'hic': poly(ell(3, 48, 6.5, 6.5), 'lip'); poly(ell(3, 48, 4, 4), 'mouth')
    elif mouth == 'shout': poly([(-20, 58), (20, 58), (16, 34), (-16, 34)], 'lip'); poly([(-17, 55.5), (17, 55.5), (13, 36.5), (-13, 36.5)], 'mouth'); poly([(-17, 55.5), (17, 55.5), (16, 50.5), (-16, 50.5)], 'white'); poly([(-13.6, 39), (13.6, 39), (13, 36.5), (-13, 36.5)], 'white'); poly(ell(0, 42.5, 8, 3), 'tongue')
    elif mouth == 'evil': poly([(-26, 63), (-14, 57), (14, 57), (26, 63), (18, 41), (8, 35), (-8, 35), (-18, 41)], 'lip'); poly([(-22, 59), (-13, 54), (13, 54), (22, 59), (15.5, 43), (7, 38), (-7, 38), (-15.5, 43)], 'mouth'); poly([(-21, 58), (-13, 54), (13, 54), (21, 58), (18, 50), (12, 50), (10, 46), (7, 50), (-7, 50), (-10, 46), (-12, 50), (-18, 50)], 'white'); poly(ell(0, 40.5, 6, 2.6), 'tongue')
    elif mouth == 'bleh': poly([(-14, 55), (14, 55), (11, 46), (-11, 46)], 'lip'); poly(ell(0, 40, 10.4, 14), 'lip'); poly([(-11, 53), (11, 53), (9, 48), (-9, 48)], 'mouth'); poly(ell(0, 40.4, 8, 11.6), 'tongue'); line([(0, 49), (0, 38)], 'lip', 2)
    elif mouth == 'sneer': poly([(-14, 49), (4, 52), (18, 61), (14, 47), (0, 45)], 'lip'); poly([(-8, 48.8), (4, 50), (14.5, 56.5), (11.5, 48.4), (0, 47)], 'white')
    elif mouth == 'yawn': poly(ell(0, 45, 10.5, 13), 'lip'); poly(ell(0, 45, 8, 10.4), 'mouth'); poly(ell(0, 39, 6, 4), 'tongue')
    elif mouth == 'wail':
        poly([(-13, 57), (13, 57), (19, 37), (-19, 37)], 'lip'); poly([(-10.5, 54.5), (10.5, 54.5), (15.5, 39.5), (-15.5, 39.5)], 'mouth'); poly([(-10.5, 54.5), (10.5, 54.5), (11, 51), (-11, 51)], 'white'); poly(ell(0, 41.5, 9, 3.4), 'tongue')
    elif mouth == 'fang': poly([(-17, 56), (19, 60), (13, 45), (-10, 45)], 'lip'); poly([(-13.5, 54), (15.5, 57), (11, 47.5), (-8.5, 47.5)], 'mouth'); poly([(-13.5, 54), (15.5, 57), (15, 53.6), (-12, 51.4)], 'white'); poly([(6, 55), (13, 55.6), (10, 48)], 'white')
    else:
        a, z, deep = dict(grin=(18, 56, 13), laugh=(20, 58, 20), open=(8.5, 55, 17), talk=(11, 54, 11))[mouth]
        if mouth == 'open': poly(ell(0, 47, 9.5, 10.5), 'lip'); poly(ell(0, 47, 7, 8), 'mouth'); poly(ell(0, 42, 5, 3.4), 'tongue')
        else:
            bowl = lambda a, z, dp: arc(0, z, a, dp, 180, 360)
            poly(bowl(a + 2.5, z + 1.2, deep + 2.6), 'lip'); poly(bowl(a, z - 1, deep - .6), 'mouth')
            poly([(-a * .84, z - 1), (a * .84, z - 1), (a * .74, z - 5.2), (-a * .74, z - 5.2)], 'white')
            if deep > 12: poly(ell(0, z - deep + 5.6, a * .42, 3), 'tongue')

    # each cell becomes the colour that fills most of it
    px = np.asarray(img).astype(np.uint32); code = (px[..., 0] << 16) | (px[..., 1] << 8) | px[..., 2]
    cells = code.reshape(GRID[1], SUB, GRID[0], SUB).swapaxes(1, 2).reshape(GRID[1], GRID[0], -1)
    out = np.zeros((GRID[1], GRID[0], 3), np.uint8)
    for y in range(GRID[1]):
        for x in range(GRID[0]):
            v, n = np.unique(cells[y, x], return_counts=True); c = int(v[n.argmax()]); out[y, x] = (c >> 16, c >> 8 & 255, c & 255)
    big = Image.fromarray(out).resize((GRID[0] * UP, GRID[1] * UP), Image.NEAREST)
    big.quantize(32).save(path, optimize=True) if path.endswith('.png') else big.save(path)

def paint_all(folder):
    os.makedirs(folder, exist_ok=True)
    for name, how in EXPRESSIONS.items(): paint(os.path.join(folder, name + '.png'), **how)

if __name__ == '__main__':
    paint_all(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets/textures/pixel_faces'))
