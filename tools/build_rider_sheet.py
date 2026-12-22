"""Builds the character-sheet rider on the existing skeleton (Blender 5, or `pip install bpy pillow`).

    python tools/build_rider_sheet.py            add `faces` to repaint the expressions too
    python tools/build_rider_sheet.py lab        Lily in her lab coat instead: writes lily_lab.blend and .glb

Reads  assets/models/rider_puffer.blend   (skeleton and Ride animation; never modified)
Writes assets/models/rider_sheet.blend and .glb, assets/textures/sheet_*.png and sheet_faces/*.jpg
Add `painted` for the earlier smooth face and its head shape; the default is the pixel face from pixel_face.py.
Body clips live in rider_clips.py (riding) and lab_clips.py (standing in the lab), and walking for both in walk_clips.py.
Axes: she faces -Y, her left is +X, up is +Z. Metres.
"""
import bpy, bmesh, math, os, random, sys
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS = os.path.join(ROOT, 'assets/models')
LAB = 'lab' in sys.argv
OUT = os.path.join(MODELS, 'lily_lab' if LAB else 'rider_sheet')
TEX = os.path.join(ROOT, 'assets/textures')
rnd = random.Random(4)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rider_clips, lab_clips, walk_clips, pixel_face
PIXEL = 'painted' not in sys.argv

bpy.ops.wm.open_mainfile(filepath=os.path.join(MODELS, 'rider_puffer.blend'))
rig = bpy.data.objects['CHAR_rider_rig']
board_old = bpy.data.objects['BOARD_snowboard']
for o in list(bpy.data.objects):
    if o.type in ('LIGHT', 'CAMERA') or (o.type == 'MESH' and o is not board_old):
        bpy.data.objects.remove(o)

# ------------------------------------------------------------------ hair bones: the game swings these
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
eb = rig.data.edit_bones
def hair_bone(name, parent, head, tail, join=False):
    b = eb.new(name); b.head, b.tail, b.parent, b.use_connect = head, tail, eb[parent], join
for s, g in (('L', 1), ('R', -1)):
    hair_bone(f'hair1.{s}', 'head', (g * .083, -.069, 1.725), (g * .085, -.077, 1.605))
    hair_bone(f'hair2.{s}', f'hair1.{s}', (g * .085, -.077, 1.605), (g * .069, -.100, 1.488), True)
hair_bone('bun', 'head', (0, .120, 1.800), (0, .185, 1.850))
if LAB:  # Lily's own frame: shoulders up and out, head a little lower. lab_outfit.py moves the meshes to match.
    import lab_outfit
    for s, g in (('L', 1), ('R', -1)):
        out = Vector((g * lab_outfit.WIDER, 0, lab_outfit.HIGHER))
        for n in ('shoulder', 'upper_arm', 'forearm', 'hand'): eb[f'{n}.{s}'].use_connect = False
        eb[f'shoulder.{s}'].head += out * .5; eb[f'shoulder.{s}'].tail += out
        for n in ('upper_arm', 'forearm', 'hand'): eb[f'{n}.{s}'].head += out; eb[f'{n}.{s}'].tail += out
    down = Vector((0, 0, -lab_outfit.HEAD_DROP))
    eb['neck'].tail += down
    for b in eb:
        if b.name == 'head' or b.name == 'bun' or b.name.startswith('hair'):
            b.use_connect = False; b.head += down; b.tail += down
# Finger bones, so a hand can close round something: all four fingers bend together at the knuckles and again half way, and the thumb by itself.
PALM, BACK = Vector((.93, 0, -.42)).normalized(), Vector((.42, 0, .93)).normalized()    # her left hand at rest: along the fingers, and out of the back of it
KNUCKLE, FINGER = .098, .055
for s, g in (('L', 1), ('R', -1)):
    wrist = Vector((.690, 0, 1.316)) + (Vector((lab_outfit.WIDER, 0, lab_outfit.HIGHER)) if LAB else Vector())
    at = lambda v: (g * v.x, v.y, v.z)
    k, m = wrist + PALM * KNUCKLE, wrist + PALM * (KNUCKLE + .45 * FINGER) - BACK * .006
    hair_bone(f'fingers.{s}', f'hand.{s}', at(k), at(m)); hair_bone(f'tips.{s}', f'fingers.{s}', at(m), at(wrist + PALM * (KNUCKLE + FINGER) - BACK * .03), True)
    t = wrist + PALM * .035 + Vector((0, -.032, 0)) - BACK * .006
    hair_bone(f'thumb.{s}', f'hand.{s}', at(t), at(t + (PALM * .72 + Vector((0, -.62, 0)) - BACK * .25).normalized() * .058))
bpy.ops.object.mode_set(mode='OBJECT')

# ------------------------------------------------------------------ colour
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c]
JACKET, PANTS, TRIM = lin('3e3e45'), lin('38383f'), lin('242428')
BOOT, SOLE, GLOVE, METAL = lin('2b2b30'), lin('d2ced2'), lin('29292e'), lin('8d8d94')
SKIN = lin('d3a084')
HAIR, HAIR_DARK, HAIR_TIP = lin('50382f'), lin('34241e'), lin('8a6350')
mix = lambda a, b, t: [x + (y - x) * t for x, y in zip(a, b)]
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))

mats = {}
def material(name, image=None, rough=.85):
    if name in mats: return mats[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = .25
    if image:
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = image
    else:
        n = nt.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'Col'
    nt.links.new(n.outputs['Color'], b.inputs['Base Color'])
    mats[name] = m
    return m

# ------------------------------------------------------------------ mesh collector
class Part:
    """Collects faces with a colour each and bone weights per vertex, then becomes a skinned object."""
    def __init__(self, name, weights, mat='SHEET_paint', smooth=False, image=None):
        self.name, self.weights, self.mat, self.smooth, self.image = name, weights, mat, smooth, image
        self.v, self.f, self.c = [], [], []
        self.shapes = {}                                                 # name -> another place for every vertex, exported as a morph target
        self.own = {}                                                    # vertex -> weights that replace the usual ones
    def add(self, pts):
        i = len(self.v); self.v += [Vector(p) for p in pts]; return list(range(i, i + len(pts)))
    def face(self, ids, col, vary=.13):
        self.f.append(ids); k = 1 + rnd.uniform(-vary, vary); self.c.append([x * k for x in col])
    def loft(self, rings, col, caps=(False, False), vary=.13, closed=True):
        """Skin a list of rings. Quads are split along alternating diagonals for a hand-cut, faceted look."""
        ids = [self.add(r) for r in rings]; n = len(rings[0])
        for j in range(len(ids) - 1):
            c = col(j) if callable(col) else col
            for i in range(n if closed else n - 1):
                a, b, d, e = ids[j][i], ids[j][(i + 1) % n], ids[j + 1][(i + 1) % n], ids[j + 1][i]
                if (i + j) % 2: self.face([a, b, d], c, vary); self.face([a, d, e], c, vary)
                else: self.face([a, b, e], c, vary); self.face([b, d, e], c, vary)
        for end, k in ((caps[0], 0), (caps[1], -1)):
            if end:
                c = col(k) if callable(col) else col
                m = self.add([sum((self.v[i] for i in ids[k]), Vector()) / n])[0]
                for i in range(n): self.face([ids[k][i], ids[k][(i + 1) % n], m], c, vary)
        return ids
    def box(self, centre, size, col, taper=1, turn=None):
        """Slab with bevelled outer face. size = (x, y, z); `taper` shrinks the +normal side (longest look)."""
        x, y, z = (s / 2 for s in size); pts = []
        for sx, sy, sz in ((-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)):
            p = Vector((sx * x, sy * y, sz * z))
            if turn: p.rotate(turn)
            pts.append(p + Vector(centre))
        i = self.add(pts)
        for q in ((0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)): self.face([i[k] for k in q], col, .06)
    def build(self):
        me = bpy.data.meshes.new(self.name); me.from_pydata([tuple(v) for v in self.v], [], self.f)
        o = bpy.data.objects.new(self.name, me); bpy.context.scene.collection.objects.link(o)
        layer = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
        for p, c in zip(me.polygons, self.c):
            p.use_smooth = self.smooth
            for l in p.loop_indices: layer.data[l].color = (*[min(1, x) for x in c], 1)
        me.color_attributes.active_color = layer
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        me.materials.append(material(self.mat, self.image))
        groups = {}
        for i, v in enumerate(self.v):
            w = {k: x for k, x in (self.own[i] if i in self.own else self.weights(v)).items() if x > .001}; t = sum(w.values())
            for k, x in w.items():
                if k not in groups: groups[k] = o.vertex_groups.new(name=k)
                groups[k].add([i], x / t, 'REPLACE')
        if self.shapes: o.shape_key_add(name='Basis')
        for name, at in self.shapes.items():
            k = o.shape_key_add(name=name); k.value = 0
            for i, p in enumerate(at): k.data[i].co = p
        o.parent = rig; o.modifiers.new('Armature', 'ARMATURE').object = rig
        return o

def ring(cx, cy, z, w, front, back=None, n=14, power=2.3, wave=0, waves=3, phase=0, jitter=0):
    """Horizontal ring; `wave` pushes points up and down in a zigzag so folds aren't level."""
    back = front if back is None else back; out = []
    for i in range(n):
        a = 2 * math.pi * i / n; c, s = math.cos(a), math.sin(a)
        x = math.copysign(abs(c) ** (2 / power), c) * w
        y = math.copysign(abs(s) ** (2 / power), s) * (back if s > 0 else front)
        k = 1 + rnd.uniform(-jitter, jitter)
        out.append((cx + x * k, cy + y * k, z + wave * math.sin(waves * a + phase)))
    return out

# ------------------------------------------------------------------ bone weights
side = lambda v: 'L' if v.x > 0 else 'R'
def w_torso(v):
    up = smooth(1.05, 1.13, v.z); ch = smooth(1.18, 1.29, v.z)
    w = {'hips': 1 - up, 'spine': up * (1 - ch), 'chest': up * ch}
    s = smooth(.11, .19, abs(v.x)) * smooth(1.27, 1.36, v.z) * .55
    return {**{k: x * (1 - s) for k, x in w.items()}, f'shoulder.{side(v)}': s}
def w_arm(v):
    x, s = abs(v.x), side(v)
    a, b, c, d = smooth(.09, .17, x), smooth(.15, .24, x), smooth(.37, .48, x), smooth(.66, .72, x)
    return {'chest': 1 - a, f'shoulder.{s}': a * (1 - b), f'upper_arm.{s}': b * (1 - c), f'forearm.{s}': c * (1 - d), f'hand.{s}': d}
def w_leg(v):
    s = side(v); t = 1 - smooth(.84, .95, v.z); k = 1 - smooth(.43, .57, v.z); f = (1 - smooth(.05, .13, v.z)) * .35
    return {'hips': 1 - t, f'thigh.{s}': t * (1 - k), f'shin.{s}': t * k * (1 - f), f'foot.{s}': t * k * f}
def w_hips(v):
    t = (1 - smooth(.80, .93, v.z)) * smooth(.01, .07, abs(v.x)) * .8; up = smooth(1.02, 1.12, v.z)
    return {'hips': (1 - t) * (1 - up), 'spine': (1 - t) * up, f'thigh.{side(v)}': t}
def w_neck(v):
    a, b = smooth(1.46, 1.52, v.z), smooth(1.55, 1.61, v.z)
    return {'chest': 1 - a, 'neck': a * (1 - b), 'head': a * b}
one = lambda bone: (lambda v: {bone: 1})
sided = lambda bone: (lambda v: {f'{bone}.{side(v)}': 1})
w_hood = lambda v: {'chest': .8, 'neck': .2}

# ------------------------------------------------------------------ jacket
J = Part('JACKET', w_torso)
T = [  # z, half width, front, back
    (1.088, .103, .088, .086), (1.104, .119, .100, .096), (1.135, .111, .094, .091), (1.185, .113, .096, .093),
    (1.235, .127, .113, .103), (1.285, .147, .136, .113), (1.325, .160, .140, .118), (1.37, .168, .124, .118),
    (1.415, .166, .110, .114), (1.452, .136, .098, .106), (1.485, .094, .086, .092)]
J.loft([ring(0, 0, z, w, f, b, n=16, wave=.006 * (i % 2), waves=4, phase=i, jitter=.018) for i, (z, w, f, b) in enumerate(T)], JACKET)
J.loft([ring(0, 0, z, w, d, n=16) for z, w, d in ((1.052, .102, .087), (1.056, .107, .092), (1.088, .106, .091), (1.092, .100, .085))], TRIM, vary=.06)
for x in (-.07, .07): J.box((x, -.088, 1.071), (.016, .016, .04), JACKET)
J.box((0, -.099, 1.071), (.03, .012, .04), JACKET)

def front_y(z):  # front surface of the jacket at height z
    for (z0, _, f0, _), (z1, _, f1, _) in zip(T, T[1:]):
        if z0 <= z <= z1: return -(f0 + (f1 - f0) * (z - z0) / (z1 - z0))
    return -T[-1][2]
zs = [1.095, 1.135, 1.185, 1.235, 1.285, 1.325, 1.37, 1.415, 1.452, 1.482]
for x0, x1, dy, col in ((-.019, .019, .009, mix(JACKET, TRIM, .35)), (-.0035, .0035, .012, TRIM)):
    J.loft([[(x0, front_y(z) + .01, z), (x0, front_y(z) - dy, z), (x1, front_y(z) - dy, z), (x1, front_y(z) + .01, z)] for z in zs], col, vary=.05)
for z in (1.13, 1.235, 1.34, 1.44): J.box((.010, front_y(z) - .011, z), (.007, .006, .007), METAL)
# mountain logo on her left chest: two peaks with snow-line notches
ly = lambda x, z: front_y(z) * (1 - .5 * (abs(x) / .165) ** 2.6) - .006
def logo(cx, cz, s):
    tri = [((-1.0, -.55), (-.42, .35), (.05, -.55)), ((-.32, -.55), (.12, .85), (.62, -.55)), ((.30, -.55), (.62, .25), (1.05, -.55))]
    for k, t in enumerate(tri):
        i = J.add([(cx + a * s, ly(cx + a * s, cz + b * s) - .0015 * k, cz + b * s) for a, b in t]); J.face(i, lin('c9c9ce'), 0)
    for a in (-.42, .12):
        t = ((a - .16, -.55), (a, -.12), (a + .16, -.55))
        i = J.add([(cx + p * s, ly(cx + p * s, cz + q * s) - .005, cz + q * s) for p, q in t]); J.face(i, JACKET, 0)
logo(.088, 1.372, .026)
# collar, open at the throat
J2 = Part('HOOD', w_hood)
def col_ring(r, z):
    out = []
    for i in range(14):
        a = math.radians(5 + 350 * i / 13); front = .5 + .5 * math.cos(a)      # 0 deg is the throat
        out.append((r * math.sin(a), .010 - r * .95 * math.cos(a), z - .014 * front))
    return out
J2.loft([col_ring(.096, 1.455), col_ring(.108, 1.50), col_ring(.108, 1.548), col_ring(.103, 1.588), col_ring(.092, 1.592), col_ring(.080, 1.54), col_ring(.076, 1.46)], JACKET, closed=False)
# hood: a heavy roll around the neck that sags to a point behind
secs = []
for i in range(17):
    a = math.radians(-148 + 296 * i / 16); b = .5 + .5 * math.cos(a); k = 1 + rnd.uniform(-.05, .05)
    R, out, up, drop = .098 + .012 * b, (.036 + .062 * b) * k, .036 + .028 * b, .125 * b ** 2.2
    d = Vector((math.sin(a), math.cos(a), 0)); c = Vector((0, .010, 1.505 + .034 * b))
    prof = [(-.018, .35 * up), (.0, up), (.45 * out, up * 1.08), (out, .30 * up), (out * .98, -.7 * up - drop * .35), (out * .62, -up - drop), (.1 * out, -up - drop * .55), (-.015, -.6 * up)]
    secs.append([c + d * (R + r) + Vector((0, 0, z)) for r, z in prof])
J2.loft(secs, JACKET, caps=(True, True), vary=.16)

S = Part('SLEEVES', w_arm)
A = [(.085, .070), (.135, .087), (.175, .092), (.215, .077), (.258, .094), (.305, .075), (.352, .090), (.398, .068), (.438, .086),
     (.488, .067), (.533, .084), (.575, .068), (.612, .084), (.645, .073), (.668, .050)]
def bone_line(x):
    pts = [(.0, 1.40), (.16, 1.385), (.423, 1.346), (.685, 1.318)]
    for (a, za), (b, zb) in zip(pts, pts[1:]):
        if x <= b: return za + (zb - za) * (x - a) / (b - a)
    return 1.318 - (x - .685) * .451
def tube_x(sgn, x, r, n, lean=0, phase=0, jitter=0, ry=1):
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n; k = r * (1 + rnd.uniform(-jitter, jitter))
        out.append((sgn * (x + lean * math.sin(2 * a + phase)), k * ry * math.cos(a), bone_line(x) + k * math.sin(a)))
    return out
for g in (1, -1):
    S.loft([tube_x(g, x, r, 12, .020 * (1 if i % 2 else -.6), i * 1.3, .06) for i, (x, r) in enumerate(A)], JACKET, vary=.17)
    S.loft([tube_x(g, x, r, 10) for x, r in ((.655, .046), (.660, .053), (.700, .051), (.704, .042))], TRIM, vary=.08)
    S.box((g * .68, -.052, bone_line(.68)), (.030, .012, .034), GLOVE)

if LAB: GLOVE = SKIN
G = Part('GLOVES', sided('hand'))
hand = Vector((.93, 0, -.42)).normalized(); nrm = Vector((.42, 0, .93)).normalized()  # along the fingers, back of the hand
for g in (1, -1):
    flip = lambda p: (g * p.x, p.y, p.z)
    base = Vector((.690, 0, 1.316))
    def sect(o, w, t): return [flip(o + Vector((0, w * a, 0)) + nrm * (t * b)) for a, b in ((-1, -.5), (-.8, .8), (0, 1), (.8, .8), (1, -.5), (.4, -1), (-.4, -1))]
    G.loft([sect(base, .036, .032), sect(base + hand * .03, .037, .027), sect(base + hand * .07, .046, .025), sect(base + hand * .105, .044, .020)], GLOVE, caps=(True, True))
    def finger(p, d, L, r, bend, thumb=False):
        rows = []; s = 'L' if g > 0 else 'R'; bends = (0, .55, 1, 1, 1)
        for t, k in ((0, 1), (.36, 1.02), (.7, .9), (.95, .72), (1.03, .3)):
            c = p + d * (L * t) - nrm * (bend * t * t * L); u = Vector((0, 1, 0)); rows.append([flip(c + u * (r * k * math.cos(q)) + nrm * (r * k * math.sin(q))) for q in [math.pi * 2 * i / 6 for i in range(6)]])
        first = len(G.v); G.loft(rows, GLOVE, caps=(True, True))
        for i in range(first, len(G.v)):    # which bone each ring of it follows; the caps at the ends come last
            j = (i - first) // 6 if i - first < 30 else (0, 4)[i - first - 30]
            G.own[i] = {f'thumb.{s}': 1} if thumb else {f'hand.{s}': .5, f'fingers.{s}': .5} if j == 0 else {f'fingers.{s}': .55, f'tips.{s}': .45} if j == 1 else {f'tips.{s}': 1}
    for y, L in ((-.033, .048), (-.011, .057), (.011, .054), (.032, .043)): finger(base + hand * .098 + Vector((0, y, 0)), hand, L, .0135, .6)
    finger(base + hand * .035 + Vector((0, -.032, 0)) - nrm * .006, (hand * .72 + Vector((0, -.62, 0)) - nrm * .25).normalized(), .058, .0145, .25, True)

# ------------------------------------------------------------------ pants
H = Part('PANTS_hips', w_hips)
H.loft([ring(0, y, z, w, f, b, n=16, jitter=.01) for z, w, f, b, y in
        ((1.058, .095, .080, .080, 0), (1.03, .102, .086, .086, 0), (1.0, .122, .096, .098, .002), (.955, .152, .108, .116, .004),
         (.905, .172, .114, .128, .006), (.862, .184, .114, .130, .006), (.832, .186, .108, .122, .004), (.806, .13, .07, .08, 0))], PANTS, caps=(False, True))
H.loft([ring(0, 0, z, w, d, n=16) for z, w, d in ((1.012, .121, .099), (1.016, .124, .102), (1.050, .110, .093), (1.054, .104, .088))], mix(PANTS, TRIM, .5), vary=.06)
for a in (-62, -28, 28, 62, 118, 152, 208, 242):
    q = math.radians(a - 90); H.box((.121 * math.cos(q), .100 * math.sin(q), 1.033), (.013, .013, .05), PANTS)
H.box((0, -.1, 1.032), (.026, .012, .024), METAL)
H.box((.004, -.108, .955), (.022, .02, .11), mix(PANTS, TRIM, .35))
for g in (1, -1):
    H.box((g * .072, .126, .915), (.082, .018, .088), PANTS); H.box((g * .072, .132, .952), (.088, .02, .026), mix(PANTS, JACKET, .8))
    H.box((g * .128, -.082, .965), (.05, .012, .012), TRIM)

L = Part('PANTS_legs', w_leg)
LEG = [  # z, centre x, half width, half depth, centre y, zigzag
    (.90, .092, .082, .100, .006, 0), (.82, .098, .090, .110, .006, .004), (.74, .103, .086, .104, .004, .01), (.67, .108, .083, .099, .002, .012),
    (.605, .113, .080, .095, 0, .018), (.565, .116, .090, .106, -.004, .024), (.525, .119, .079, .096, -.002, .024), (.485, .122, .092, .108, 0, .02),
    (.43, .127, .086, .102, .002, .018), (.365, .132, .094, .110, .002, .02), (.305, .138, .103, .120, 0, .024), (.262, .142, .119, .138, -.004, .022),
    (.235, .145, .104, .122, -.002, .024), (.195, .148, .131, .152, -.008, .02), (.168, .150, .109, .130, -.006, .02), (.128, .152, .137, .162, -.014, .016),
    (.100, .153, .114, .140, -.012, .012), (.064, .153, .127, .154, -.018, .006), (.052, .153, .098, .122, -.014, .004)]
for g in (1, -1):
    L.loft([[(g * x, y, z) for x, y, z in ring(cx, cy, z, w, d, n=14, wave=wv, waves=3, phase=i * 2.1, jitter=.035 if .1 < z < .75 else .008)]
            for i, (z, cx, w, d, cy, wv) in enumerate(LEG)], PANTS, vary=.17)
    for z, cx, w, h, dp in ((.665, .108, .083, .135, .125), (.425, .126, .086, .115, .110)):
        x = g * (cx + w + .007)
        L.box((x, .002, z), (.030, dp, h), mix(PANTS, JACKET, .6)); L.box((g * (cx + w + .014), .002, z + h * .42), (.032, dp + .008, h * .26), JACKET)
        L.box((g * (cx + w + .032), .002, z + h * .34), (.006, .016, .02), TRIM)

# ------------------------------------------------------------------ boots
B = Part('BOOTS', sided('foot'))
outline = [(0, -1), (.55, -.93), (.92, -.68), (1, -.35), (.84, .08), (.80, .5), (.80, .82), (.5, 1), (0, 1.02), (-.5, 1), (-.80, .82), (-.80, .5), (-.78, .08), (-.94, -.35), (-.88, -.68), (-.5, -.93)]
def foot(g, z, w, toe, heel, dz=0):
    mid, half = (heel + toe) / 2, (heel - toe) / 2
    return [(g * (.142 + x * w), mid + y * half, z + dz * max(0, -y)) for x, y in outline]
for g in (1, -1):
    B.loft([foot(g, .0, .064, -.176, .094), foot(g, .010, .070, -.188, .102), foot(g, .034, .070, -.190, .103), foot(g, .046, .066, -.184, .098)], SOLE, caps=(True, True), vary=.05)
    for y in (-.12, -.05, .03): B.box((g * .142, y, .004), (.146, .016, .014), mix(SOLE, TRIM, .55))
    B.loft([foot(g, .042, .064, -.180, .096), foot(g, .078, .065, -.180, .096), foot(g, .108, .060, -.158, .092), foot(g, .138, .056, -.108, .090), foot(g, .20, .056, -.082, .088)], BOOT, caps=(False, True))
    B.box((g * .142, -.150, .092), (.098, .055, .024), mix(BOOT, TRIM, .5))

# ------------------------------------------------------------------ face texture
W, HH, X0, X1, Z0, Z1 = 1024, 1280, -.1, .1, 1.58, 1.83
SS = 2
# Expressions. lid: how open each eye is, (her left, her right), 0 = shut. brow: (raise, tilt) in mm, tilt + lifts the inner
# ends (worried), - drops them (determined). cheek pushes the lower lids up. blush strengthens the cheeks.
FACES = {
    'neutral': dict(),
    'blink': dict(lid=(0, 0)),
    'focus': dict(lid=(.74, .74), brow=((-4, -6), (-4, -6)), mouth='set', cheek=1),
    'happy': dict(lid=(.86, .86), brow=((3, 1), (3, 1)), mouth='grin', cheek=3.5, blush=.3),
    'joy': dict(lid=(0, 0), brow=((5, 3), (5, 3)), mouth='laugh', cheek=3, blush=.4),
    'whoa': dict(lid=(1.2, 1.2), brow=((9, 3), (9, 3)), mouth='open'),
    'grimace': dict(lid=(0, .62), brow=((-6, -3), (1, 7)), mouth='grit', cheek=3),
    'talk': dict(mouth='open', cheek=1),
    'wink': dict(lid=(0, .92), brow=((-2, 0), (6, 0)), mouth='smirk', cheek=1.5, blush=.25),
}
def paint_face(path, size=None, lid=(1, 1), brow=((0, 0), (0, 0)), mouth='soft', cheek=0, blush=0):
    w, h = W * SS, HH * SS; k = w / 200  # px per mm
    P = lambda x, z: (w / 2 + x * k, (Z1 * 1000 - 1580 - z) * k)          # mm from the midline, mm above 1.58
    rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
    img = Image.new('RGB', (w, h), rgb('bd8265'))
    def soft(shapes, colour, alpha, blur):
        m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m)
        for s in shapes: d.polygon([P(*p) for p in s], fill=int(255 * alpha))
        img.paste(Image.new('RGB', (w, h), rgb(colour)), (0, 0), m.filter(ImageFilter.GaussianBlur(blur * k)) if blur else m)
    both = lambda s: [s, [(-x, z) for x, z in s]]
    ell = lambda cx, cz, a, b: [(cx + a * math.cos(t / 24 * math.pi), cz + b * math.sin(t / 24 * math.pi)) for t in range(48)]
    curve = lambda pts, n=12: [tuple(sum(c) for c in zip(*[(p[0] * b, p[1] * b) for p, b in zip((p0, p1, p2, p3), (
        -.5 * t + t * t - .5 * t ** 3, 1 - 2.5 * t * t + 1.5 * t ** 3, .5 * t + 2 * t * t - 1.5 * t ** 3, -.5 * t * t + .5 * t ** 3))]))
        for p0, p1, p2, p3 in zip([pts[0]] + pts[:-2], pts[:-1], pts[1:], pts[2:] + [pts[-1]]) for t in [i / n for i in range(n)]] + [pts[-1]]
    # big soft planes: jaw and temples darker, centre of the face lighter
    soft(both([(100, 0), (100, 250), (66, 250), (70, 150), (74, 105), (58, 62), (24, 16), (20, 0)]), '935c46', .75, 6)
    soft([[(-60, 250), (60, 250), (52, 214), (0, 196), (-52, 214)]], '98624c', .8, 5)
    soft([ell(0, 160, 24, 26), ell(0, 40, 14, 9)], 'cd9474', .7, 9)
    soft(both(ell(44, 82 + cheek, 20, 11)), 'cf7f66', .55 + blush, 8)
    soft([[(-15, 32), (15, 32), (10, 22), (-10, 22)]], '9a634c', .0, 3)
    E, Z = 41.5, 114                                                     # eye centre
    for g, op, (lift, tilt) in ((1, lid[0], brow[0]), (-1, lid[1], brow[1])):
        eye = lambda pts: [[(g * (E + 1.12 * o), Z + 1.12 * u) for o, u in pts]]
        shut = op < .05
        dy = lambda u: (u + 8) * (op - 1) if u > -8 else 0                # how far the lid has moved a point at height u
        up = lambda pts: [(o, u + dy(u)) for o, u in pts]                 # upper lid, scaled by how open it is
        low = lambda pts: [(o, u + cheek * (1 if u < 0 else 0)) for o, u in pts]
        soft(eye([(-22, -4), (-14, 20), (0, 30), (18, 30), (32, 20), (24, 2)]), '96583f', .75, 4)      # shadow on the lids
        soft(eye(curve([(-18, -8), (0, -12), (20, -6)]) + [(18, -13), (0, -18), (-16, -13)]), 'a2664e', .55, 3)
        ink = '17100f'
        if shut:
            # closed: a curved lash line, thick in the middle and swept out at the corner
            line = curve([(-21, -1), (-10, -6.5), (3, -8), (16, -4), (27, 4), (37, 11)])
            soft(eye(line + curve([(37, 11), (28, 1), (17, -9), (3, -13), (-10, -10.5), (-21, -1)])), ink, 1, .15)
            for o, u, a, b in ((-3, -11, -5, -17), (5, -12, 5.5, -19.5), (12, -10, 15, -19), (19, -6, 25, -14.5), (25, -1, 33, -8), (30, 4, 39.5, -.5)):
                soft(eye([(o - 2, u), (o + 2, u + 1.4), (a, b)]), ink, 1, .1)
            soft(eye(curve([(-16, 6), (-4, 3), (9, 3), (21, 9)]) + curve([(21, 8), (9, 1.6), (-4, 1.6), (-16, 6)])), '5e3425', .8, .4)
        else:
            white = up(curve([(-19, -5), (-13, 9), (-2, 16), (11, 15.5), (22, 9), (23, 4)])) + low(curve([(23, 4), (15, -4), (3, -7.5), (-10, -7), (-19, -5)]))
            soft(eye(white), 'dcd9df', 1, 0)
            m = Image.new('L', (w, h), 0)
            for s in eye(white): ImageDraw.Draw(m).polygon([P(*p) for p in s], fill=255)
            layer = img.copy(); d = ImageDraw.Draw(layer)
            cx, cz = g * (E - 1.5), Z + 4.7 + dy(5) * .4
            dot = lambda x, z, a, b, c: d.polygon([P(*p) for p in ell(x, z, 1.12 * a, 1.12 * b)], fill=rgb(c))
            d.polygon([P(g * (E + 1.12 * o), Z + 1.12 * u) for o, u in up(curve([(-20, 2), (-12, 7), (0, 10), (12, 9), (24, 5)])) + [(24, 25), (-20, 25)]], fill=rgb('a9a6b4'))
            dot(cx, cz, 12.6, 13, '2c1d17'); dot(cx, cz, 11.2, 11.6, '6e4e3a'); dot(cx, cz - 4.5, 8, 5.4, '94694b')
            d.polygon([P(cx + o, cz + u + dy(9)) for o, u in curve([(-13, 3), (0, 5.5), (13, 3)]) + [(13, 26), (-13, 26)]], fill=rgb('412c22'))
            dot(cx, cz, 5.6, 6, '140d0b')
            dot(cx - 5, cz + 5.2 + dy(9) * .6, 3.2, 2.5, 'ffffff'); dot(cx + 5.4, cz - 4.6, 1.5, 1.3, 'd9c6b8')
            img.paste(layer, (0, 0), m)
            # lashes: thick upper line sweeping into a wing, spikes, finer lower lashes
            upper = curve([(-22, -8), (-17, 6), (-9, 16), (2, 20.5), (13, 20), (24, 15.5), (36, 21)]) + curve([(36, 21), (28, 9), (23, 6.5), (12, 14), (0, 14.8), (-10, 9), (-22, -8)])
            thin = lambda pts: [(o, u + (dy(u) if o < 24 else dy(15.5))) for o, u in pts]
            soft(eye(thin(upper)), ink, 1, .15)
            for o, u, a, b in ((-4, 18, -5, 25), (3, 20, 3.5, 28), (10, 20, 13, 29), (16, 18.5, 21.5, 28.5), (22, 16, 30, 27), (28, 16, 37, 26)):
                k_ = dy(min(u, 16.5)); soft(eye([(o - 2.2, u + k_), (o + 2.2, u - .6 + k_), (a, b + k_)]), ink, 1, .1)
            soft(eye(low(curve([(6, -7.6), (15, -4.8), (24, 5)]) + curve([(24, 3), (16, -6), (6, -8.4)]))), ink, .95, .15)
            for o, u, a, b in ((8, -7, 9.5, -11.5), (13, -5.5, 16, -10), (18, -2, 22.5, -6), (22, 2, 27.5, -1.5)):
                soft(eye(low([(o - 1.1, u), (o + 1.1, u + .5), (a, b)])), ink, .95, .1)
            crease = dy(17) * .6
            soft(eye([(o, u + crease) for o, u in curve([(-15, 17), (-5, 25), (7, 27.5), (20, 24)]) + curve([(20, 23), (7, 26), (-5, 23.6), (-15, 17)])]), '5e3425', .9, .3)
        # brow
        soft(eye([(o - min(0, tilt) * -.25, u + lift - tilt * (o - 3) / 28) for o, u in [(-25, 29), (-25.5, 39.5), (6, 48), (24, 44.5), (31, 38.5), (22, 40), (6, 39.5)]]), '3a2822', 1, .35)
    # nose: lit bridge and tip, shaded underside, small nostrils
    soft([[(-4, 122), (4, 122), (6, 92), (-6, 92)]], 'cc9172', .6, 3)
    soft([[(-9, 80), (0, 88), (9, 80), (5, 76.5), (-5, 76.5)]], 'd8a184', .85, 1.6)
    soft([[(-11, 77), (-4, 76), (4, 76), (11, 77), (6, 71.5), (-6, 71.5)]], '8a503c', .8, 1.3)
    soft(both(ell(5, 74.6, 2.4, 1.1)), '5f3224', .75, .5)
    # mouth
    stroke = lambda pts, wd=1.2, c='6d352d': ImageDraw.Draw(img).line([P(*p) for p in pts], fill=rgb(c), width=int(wd * k), joint='curve')
    def opened(top, bottom, teeth, tongue=0):
        """An open mouth: lips around a dark inside, with upper teeth and perhaps a tongue."""
        def grow(pts, dz): return [(x * 1.06, z + dz) for x, z in pts]
        soft([grow(top, 5.2) + grow(bottom, -.5)], 'a35d52', 1, .4); soft([top + grow(bottom, -6)], 'c87f73', 1, .4)
        soft([ell(-3, min(z for _, z in bottom) - 3.2, 5, 1.1)], 'f0bfb2', .8, .5)
        m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon([P(*p) for p in top + bottom], fill=255)
        layer = Image.new('RGB', (w, h), rgb('4a1d1c')); d = ImageDraw.Draw(layer)
        if tongue: d.polygon([P(*p) for p in ell(0, min(z for _, z in bottom) + tongue * .35, 11, tongue)], fill=rgb('b5605a'))
        d.polygon([P(*p) for p in top + [(x * .97, z - teeth) for x, z in reversed(top)]], fill=rgb('ece8ea'))
        img.paste(layer, (0, 0), m)
        return m
    if mouth == 'soft':
        soft([[(-14, 47), (14, 47), (9, 39), (-9, 39)]], '99604b', .55, 2.5)
        soft([curve([(-19, 57.5), (-10, 61.5), (-3.5, 64.5), (0, 62.8), (3.5, 64.5), (10, 61.5), (19, 57.5)]) + [(8, 55.5), (0, 56.5), (-8, 55.5)]], 'a35d52', 1, .4)
        soft([curve([(-17, 56.5), (-9, 48.5), (0, 46), (9, 48.5), (17, 56.5)]) + [(8, 56), (0, 57), (-8, 56)]], 'c87f73', 1, .4)
        soft([ell(-3.5, 52, 4, 1.3), ell(5, 52.3, 2, 1)], 'f0bfb2', .85, .5)
        line = curve([(-24, 60.5), (-19, 57.4), (-8, 55.8), (0, 56.8), (8, 55.8), (19, 57.4), (24.5, 61.5)])
        ImageDraw.Draw(img).line([P(*p) for p in line], fill=rgb('6d352d'), width=int(1.2 * k), joint='curve')
    elif mouth == 'set':                                                 # pressed together, level
        soft([[(-14, 47), (14, 47), (9, 39), (-9, 39)]], '99604b', .6, 2.5)
        soft([curve([(-17, 56), (-9, 60), (-3.5, 62), (0, 60.8), (3.5, 62), (9, 60), (17, 56)]) + [(8, 55), (0, 55.5), (-8, 55)]], 'a35d52', 1, .4)
        soft([curve([(-15, 55.5), (-9, 49.5), (0, 47.5), (9, 49.5), (15, 55.5)]) + [(8, 55), (0, 56), (-8, 55)]], 'c87f73', 1, .4)
        stroke(curve([(-21, 54), (-17, 55.6), (-8, 55.4), (0, 56), (8, 55.4), (17, 55.6), (21, 54)]), 1.4)
    elif mouth == 'smirk':                                               # one corner up
        soft([[(-14, 47), (14, 47), (9, 39), (-9, 39)]], '99604b', .55, 2.5)
        soft([curve([(-17, 55.5), (-9, 60.5), (-3, 63.8), (0, 62.4), (4, 64.5), (12, 63), (21, 61.5)]) + [(9, 56.8), (0, 56), (-8, 55)]], 'a35d52', 1, .4)
        soft([curve([(-15, 55), (-8, 48), (1, 46), (10, 50), (18, 59)]) + [(9, 57.5), (0, 56.5), (-8, 55)]], 'c87f73', 1, .4)
        soft([ell(-2.5, 51.8, 4, 1.3)], 'f0bfb2', .85, .5)
        stroke(curve([(-19, 56), (-15, 55), (-7, 55.2), (1, 56.4), (10, 57.6), (20, 61), (27.5, 68)]), 1.4)
        stroke(curve([(26, 71.5), (29.5, 68.5), (30, 64.5)]), .9, '8f5642')
    elif mouth == 'grin':
        opened(curve([(-26, 64), (-14, 59), (0, 58), (14, 59), (26, 64)]), curve([(26, 64), (17, 51), (0, 46.5), (-17, 51), (-26, 64)]), 7)
        for g in (1, -1): stroke([(g * x, z) for x, z in curve([(24.5, 66.8), (28, 65.4), (29, 62)])], 1.1, '7d4636')
    elif mouth == 'laugh':
        opened(curve([(-27, 66), (-14, 61), (0, 60), (14, 61), (27, 66)]), curve([(27, 66), (20, 47), (0, 38), (-20, 47), (-27, 66)]), 7, 11)
        for g in (1, -1): stroke([(g * x, z) for x, z in curve([(25.5, 69), (29, 67.5), (30, 64)])], 1.1, '7d4636')
    elif mouth == 'open':
        opened(curve([(-15, 57), (-8, 62.5), (0, 63), (8, 62.5), (15, 57)]), curve([(15, 57), (11.5, 44), (0, 38.5), (-11.5, 44), (-15, 57)]), 4.5, 7)
    elif mouth == 'grit':
        opened(curve([(-25, 57), (-14, 62), (0, 61), (14, 62.5), (26, 60)]), curve([(26, 60), (20, 49.5), (0, 49), (-19, 48), (-25, 57)]), 20)
        for x in (-18, -12, -6, 0, 6, 12, 18): stroke([(x, 61), (x * .96, 49.5)], .5, 'a39a9f')
        stroke(curve([(-23, 55), (-10, 55), (0, 55.3), (10, 55.2), (23, 56.5)]), .7, '8b7f86')
        for g in (1, -1): stroke([(g * x, z) for x, z in curve([(28, 63), (31, 58), (29, 52)])], 1, '7d4636')
    img = img.resize(size or (W, HH), Image.LANCZOS)
    img.save(path, **({'quality': 88} if path.endswith('.jpg') else {})); return img
FACE = os.path.join(TEX, 'sheet_face_pixel.png' if PIXEL else 'sheet_face.png')
if PIXEL: pixel_face.paint(FACE); pixel_face.paint_all(os.path.join(TEX, 'pixel_faces'))
else: paint_face(FACE)
os.makedirs(os.path.join(TEX, 'sheet_faces'), exist_ok=True)
for name, how in FACES.items():                                          # the game swaps these onto her head
    f = os.path.join(TEX, 'sheet_faces', name + '.jpg')
    if 'faces' in sys.argv or not os.path.exists(f): paint_face(f, (768, 960), **how)

# ------------------------------------------------------------------ head
def interp(table, z):
    for a, b in zip(table, table[1:]):
        if a[0] <= z <= b[0]:
            t = (z - a[0]) / (b[0] - a[0]); t = t * t * (3 - 2 * t) * .5 + t * .5
            return [x + (y - x) * t for x, y in zip(a[1:], b[1:])]
    return table[0][1:] if z < table[0][0] else table[-1][1:]
SHAPE = [(1.600, .014, .078, -.02), (1.606, .027, .088, .012), (1.620, .046, .094, .045), (1.640, .063, .096, .066), (1.662, .074, .097, .082),
         (1.69, .0805, .096, .096), (1.72, .082, .096, .105), (1.76, .083, .096, .108), (1.80, .079, .088, .100), (1.83, .062, .066, .080), (1.85, .032, .034, .044), (1.856, .004, .004, .006)]
if PIXEL:  # rounder cheeks and a softer jaw
    soften = {1.606: .032, 1.620: .053, 1.640: .070, 1.662: .0795, 1.69: .083}
    SHAPE = [(z, soften.get(z, w), f, b) for z, w, f, b in SHAPE]
NOSE, LIPS = (.45, .15) if PIXEL else (1, 1)
bump = lambda x, z, cx, cz, sx, sz: math.exp(-((x - cx) / sx) ** 2 - ((z - cz) / sz) ** 2)
def head_ring(z, n=48):
    w, f, b = interp(SHAPE, z); out = []
    for i in range(n):
        a = 2 * math.pi * i / n; c, s = math.cos(a), math.sin(a)
        x = math.copysign(abs(c) ** .82, c) * w
        y = math.copysign(abs(s) ** (.92 if s > 0 else .84), s) * (b if s > 0 else f)
        if s < 0:
            k = min(1, -s * 1.6)
            y -= k * (NOSE * (.0195 * bump(x, z, 0, 1.6605, .0085, .010) + .010 * bump(x, z, 0, 1.678, .0062, .018)) + LIPS * .006 * bump(x, z, 0, 1.637, .017, .0075) + .004 * bump(x, z, 0, 1.612, .016, .008))
            y += k * .0055 * (bump(x, z, .041, 1.694, .02, .013) + bump(x, z, -.041, 1.694, .02, .013))
        out.append((x, y, z))
    return out
face_img = bpy.data.images.load(FACE); face_img.pack()
HD = Part('HEAD', one('head'), mat='SHEET_face', smooth=True, image=face_img)
zlist = [1.600 + .256 * i / 44 for i in range(45)]
HD.loft([head_ring(z) for z in zlist], (1, 1, 1), caps=(True, True), vary=0)
head = HD.build()
uv = head.data.uv_layers.new(name='UVMap')
for l in head.data.loops:
    v = head.data.vertices[l.vertex_index].co
    behind = v.y > .012                              # back of the head: plain skin, no mirrored face
    uv.data[l.index].uv = (.03, .02) if behind else ((v.x - X0) / (X1 - X0), (v.z - Z0) / (Z1 - Z0))

K = Part('SKIN', w_neck)
K.loft([ring(0, y, z, w, d, n=12) for z, w, d, y in ((1.44, .052, .05, .018), (1.50, .040, .041, .018), (1.56, .037, .039, .016), (1.625, .040, .044, .010))], mix(SKIN, lin('a87258'), .35), vary=.04)
KE = Part('EARS', one('head'))
for g in (1, -1):
    c = Vector((g * .090, .012, 1.686)); o = Vector((g * .9, .35, 0)).normalized(); bk = Vector((-g * .35, .9, 0)).normalized()
    rim = [(-.008, -.027), (.006, -.025), (.014, -.007), (.020, .013), (.015, .029), (.001, .026), (-.009, .010)]
    outer = [c + bk * a + o * (.007 + .75 * max(0, a)) + Vector((0, 0, b)) for a, b in rim]
    inner = [c + (p - c) * .55 - o * .003 for p in outer]; root = [c + (p - c) * .8 - o * .024 for p in outer]
    KE.loft([root, outer, inner], lambda j: SKIN if j == 0 else mix(SKIN, lin('a86d56'), .55), caps=(False, True), vary=.05)

# ------------------------------------------------------------------ hair
R = Part('HAIR', one('head'))
C = Vector((0, .012, 1.725))
def spline(pts, n):
    pts = [Vector(p) for p in pts]; P = [pts[0]] + pts + [pts[-1]]; out = []
    for i in range(n):
        u = i / (n - 1) * (len(pts) - 1); j = min(int(u), len(pts) - 2); t = u - j; a, b, c, d = P[j:j + 4]
        out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out
def lock(pts, widths, thick=.010, tone=0, tip=.0, n=6, away=None, vary=.12, swing=None):
    """A flat, pointed blade of hair with a raised ridge down its middle."""
    path = spline(pts, n); rows = []
    for i, p in enumerate(path):
        u = i / (n - 1); q = u * (len(widths) - 1); j = min(int(q), len(widths) - 2); w = widths[j] + (widths[j + 1] - widths[j]) * (q - j)
        t = (path[min(i + 1, n - 1)] - path[max(i - 1, 0)]).normalized()
        out = (p - (away or C)); out = (out - t * out.dot(t)).normalized(); s = t.cross(out)
        h = thick * (.35 + .65 * min(1, w / .02)); w = max(w, .0006)
        rows.append([p - s * w, p - s * w * .35 + out * h, p + s * w * .3 + out * h * .8, p + s * w, p - out * h * .5])
    base = mix(HAIR, HAIR_DARK, max(0, -tone)) if tone < 0 else mix(HAIR, HAIR_TIP, tone)
    first = len(R.v)
    R.loft(rows, lambda j: mix(base, HAIR_TIP, tip * max(0, j / (n - 2)) ** 1.5), caps=(True, True), vary=vary)
    if swing:
        for i in range(first, len(R.v)): R.own[i] = swing(R.v[i])
def w_strand(v):  # rooted at the temple, looser toward the tip
    a, b = 1 - smooth(1.655, 1.735, v.z), 1 - smooth(1.555, 1.645, v.z)
    return {'head': 1 - a, f'hair1.{side(v)}': a * (1 - b), f'hair2.{side(v)}': a * b}
w_bun = lambda v: (lambda t: {'head': 1 - t, 'bun': t})(smooth(.108, .140, v.y))
# scalp: everything behind the hairline
rows = []
for j in range(9):
    e = math.radians(-46 + 134 * j / 8); row = []
    for i in range(20):
        a = 2 * math.pi * i / 20; s, c = math.sin(a), math.cos(a)
        rx, ry, rz = .0915, (.116 if s > 0 else .104), .134
        k = 1 + .025 * (i % 2) + rnd.uniform(-.01, .01)
        row.append(C + Vector((rx * c * math.cos(e) ** .8 * k, ry * s * math.cos(e) ** .8 * k, rz * math.sin(e))))
    rows.append(row)
ids = [R.add(r) for r in rows]
for j in range(8):
    for i in range(20):
        q = [ids[j][i], ids[j][(i + 1) % 20], ids[j + 1][(i + 1) % 20], ids[j + 1][i]]; m = sum((R.v[x] for x in q), Vector()) / 4
        if m.y < -.010 and m.z < 1.793: continue                      # leave the face open
        if m.y < .035 and m.z < 1.712: continue                       # and the ears
        R.face(q[:3], mix(HAIR, HAIR_DARK, .55)); R.face([q[0], q[2], q[3]], mix(HAIR, HAIR_DARK, .45))
bun = Vector((0, .156, 1.832))
for g in (1, -1):
    m = lambda *p: [(g * x, y, z) for x, y, z in p]
    # swept back from the hairline into the bun
    for x, z, xm, tone in ((.012, 1.846, .010, 0), (.036, 1.842, .036, -.35), (.060, 1.826, .062, .08), (.079, 1.795, .084, -.25), (.089, 1.755, .097, .05)):
        lock(m((x, -.082 + abs(x) * .35, z), (xm, -.02, 1.725 + .152 * math.sqrt(max(.05, 1 - (xm / .105) ** 2))), (xm * .85, .07, 1.74 + .118 * math.sqrt(max(.05, 1 - (xm / .115) ** 2))), (xm * .25, .135, 1.822)), (.012, .021, .020, .012), .011, tone, n=7)
    for x, y, z, tone in ((.088, .045, 1.70, -.1), (.072, .088, 1.672, .06), (.040, .112, 1.652, -.3), (.012, .118, 1.648, 0)):
        lock(m((x, y, z), (x * .98, y + .022, z + .055), (x * .6, .13, 1.77), (x * .2, .14, 1.81)), (.013, .021, .018, .010), .010, tone)
    # curtain bangs, parted in the middle
    lock(m((.004, -.076, 1.860), (.038, -.103, 1.838), (.073, -.097, 1.782), (.094, -.078, 1.722), (.112 if g > 0 else .122, -.066, 1.655 if g > 0 else 1.668)), (.012, .031, .034, .024, .0), .013, .02, .35, n=8)
    lock(m((.003, -.086, 1.850), (.024, -.106, 1.826), (.050, -.108, 1.782), (.068, -.099, 1.742), (.078, -.094, 1.712)), (.008, .018, .021, .013, .0), .010, .16, .25, n=7)
    lock(m((.010, -.050, 1.872), (.056, -.074, 1.852), (.092, -.055, 1.795), (.106, -.032, 1.735), (.116, -.020, 1.690)), (.012, .026, .028, .018, .0), .012, -.25, .30, n=7)
    if PIXEL:  # a fringe that brings the hairline down to suit the bigger eyes
        lock(m((.001, -.088, 1.846), (.008, -.111, 1.804), (.017, -.116, 1.770), (.034, -.114, 1.743)), (.009, .019, .018, .0), .009, .05, .25, n=6)
        lock(m((.004, -.090, 1.842), (.028, -.113, 1.799), (.050, -.113, 1.762), (.071, -.103, 1.728)), (.010, .023, .021, .0), .010, -.12, .25, n=7)
        lock(m((.010, -.088, 1.838), (.044, -.106, 1.806), (.068, -.100, 1.768), (.082, -.090, 1.722)), (.010, .022, .018, .0), .010, .10, .3, n=7)
    # long loose strands in front of the ears
    lock(m((.078, -.066, 1.775), (.088, -.072, 1.70), (.086, -.074, 1.62), (.078, -.088, 1.545), (.069, -.100, 1.492)), (.010, .0125, .0125, .010, .0), .007, .05, .75, n=9, swing=w_strand)
    lock(m((.086, -.040, 1.76), (.094, -.044, 1.68), (.090, -.045, 1.61), (.084, -.052, 1.565)), (.005, .007, .006, .0), .005, -.2, .5, swing=w_strand)
    # flyaways
    lock(m((.050, -.020, 1.862), (.084, -.010, 1.872), (.112, .004, 1.862)), (.008, .008, .0), .005, .1, .5, n=5)
    lock(m((.088, .02, 1.775), (.108, .022, 1.755), (.124, .012, 1.715)), (.009, .010, .0), .006, 0, .5, n=5)
    lock(m((.050, .108, 1.665), (.058, .112, 1.62), (.050, .112, 1.575)), (.008, .007, .0), .005, 0, .6, n=5)
lock([(0, -.094, 1.796), (0, -.099, 1.826), (0, -.074, 1.866)], (.016, .020, .010), .006, -.8, n=4)   # shaded roots at the parting
# messy bun: a knot wrapped in overlapping coils, with ends sticking out
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.055)
knot = len(R.v)
i0 = R.add([bun + v.co * rnd.uniform(.9, 1.08) for v in bm.verts])
for f in bm.faces: R.face([i0[v.index] for v in f.verts], mix(HAIR, HAIR_DARK, .6))
bm.free()
for k in range(11):
    ax = Vector((rnd.uniform(-.8, .8), rnd.uniform(.1, 1), rnd.uniform(-.9, .9))).normalized(); u = ax.orthogonal().normalized(); w = ax.cross(u); a0 = rnd.uniform(0, 6.28); rr = rnd.uniform(.053, .065); off = ax * rnd.uniform(-.012, .018)
    lock([bun + off + u * (rr * math.cos(a0 + t)) + w * (rr * math.sin(a0 + t)) for t in (0, .8, 1.6, 2.4, 3.1)], (.007, .020, .024, .018, .002), .015, rnd.uniform(-.35, .2), n=8, away=bun)
for d, ln in (((-.75, -.2, .75), .075), ((.8, .1, .55), .06), ((-.9, .3, .1), .062), ((.3, .3, 1), .05), ((.75, .5, -.35), .055), ((-.25, -.4, 1), .062)):
    d = Vector(d).normalized(); lock([bun + d * .045, bun + d * (.045 + ln * .5) + Vector((0, .004, .004)), bun + d * (.045 + ln) - Vector((0, 0, .012))], (.011, .010, .0), .006, .05, .45, n=5, away=bun - Vector((0, 0, .05)))
for x, y, z in ((-.024, .172, 1.70), (.006, .182, 1.685), (.030, .168, 1.712)):   # tail ends hanging under it
    lock([bun + Vector((x * .5, .012, -.030)), ((x * .9, y, z + .050)), (x * 1.3, y - .004, z)], (.014, .014, .0), .007, 0, .5, n=6, away=Vector((0, .06, 1.76)))
for i in range(knot, len(R.v)): R.own[i] = w_bun(R.v[i])
lock([(-.036, .108, 1.800), (-.030, .098, 1.856), (.004, .096, 1.880), (.032, .102, 1.858), (.036, .110, 1.800)], (.004, .006, .006, .006, .004), .008, .15, n=8)  # the strand tied round it
# Close to the skull, under all of it: a cap the shape of her head, so a gap between two locks shows hair and never skin.
HAIRLINE = [(-.120, 1.806), (-.085, 1.800), (-.066, 1.778), (-.045, 1.742), (-.015, 1.708), (.018, 1.712), (.036, 1.668), (.060, 1.628), (.120, 1.618)]   # y, z
def hairline(y):
    for (a, p), (b, q) in zip(HAIRLINE, HAIRLINE[1:]):
        if y <= b: return p + (q - p) * max(0, (y - a) / (b - a))
    return HAIRLINE[-1][1]
luck = rnd.getstate()                                            # the rest of her must come out exactly as before
levels = [1.612 + .246 * i / 34 for i in range(35)]
cap = []
for z in levels:
    row = []
    for x, y, z in head_ring(min(z, 1.8555)):
        d = Vector((x, y - .012, (z - 1.725) * .8)).normalized(); row.append(Vector((x, y, z)) + d * .0035)
    cap.append(R.add(row))
top_of_cap = R.add([(0, .003, 1.861)])[0]
for a, b in zip(cap, cap[1:]):
    for i in range(48):
        q = [a[i], a[(i + 1) % 48], b[(i + 1) % 48], b[i]]; m = sum((R.v[k] for k in q), Vector()) / 4
        if m.z > hairline(m.y): R.face(q, mix(HAIR, HAIR_DARK, .5), 0)
for i in range(48): R.face([cap[-1][i], cap[-1][(i + 1) % 48], top_of_cap], mix(HAIR, HAIR_DARK, .5), 0)
rnd.setstate(luck)

if LAB:
    top = lab_outfit.build(globals()); lab_outfit.fit_arms(G)
else: top = (J, J2, S)
for p in (*top, *(() if LAB else (H, L)), G, B, K, KE, R): p.build()
if LAB:
    for n in ('HEAD', 'EARS', 'HAIR', 'GOGGLES'):
        for v in bpy.data.objects[n].data.vertices: v.co.z -= lab_outfit.HEAD_DROP

# ------------------------------------------------------------------ board: same size and place, new shape and graphic
def paint_board(path):
    w, h = 512, 2048; img = Image.new('RGB', (w, h), '#202024'); d = ImageDraw.Draw(img); X = lambda u, v: (u * w, v * h)
    poly = lambda pts, c: d.polygon([X(*p) for p in pts], fill=c)
    poly([(0, .285), (.36, .345), (0, .43)], '#8f919b'); poly([(.25, .352), (.78, .235), (.72, .29), (1, .222), (1, .27), (.2, .375)], '#a9a9b0')
    poly([(0, .445), (1, .228), (1, .372), (0, .575)], '#33456b'); poly([(0, .575), (1, .372), (1, .580), (0, .765)], '#777c90')
    poly([(.62, .452), (1, .372), (1, .43), (.86, .50), (.9, .455)], '#9094a6')
    for t in (((.24, .160), (.38, .128), (.50, .160)), ((.36, .160), (.51, .103), (.68, .160)), ((.55, .160), (.66, .124), (.80, .160))): poly(t, '#c6c6cb')
    for a in (.38, .52): poly(((a - .05, .160), (a, .139), (a + .05, .160)), '#202024')
    img.filter(ImageFilter.GaussianBlur(.7)).save(path)
paint_board(os.path.join(TEX, 'sheet_board.png'))
bi = bpy.data.images.load(os.path.join(TEX, 'sheet_board.png')); bi.pack()
vs = [v.co for v in board_old.data.vertices]
lo = [min(v[i] for v in vs) for i in range(3)]; hi = [max(v[i] for v in vs) for i in range(3)]
mid = [(a + b) / 2 for a, b in zip(lo, hi)]; hw, hl = (hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2
def half_width(t):  # t in -1..1 along the board: rounded ends, slight sidecut
    a = abs(t); e = .80
    return hw * (.88 + .12 * (a / e) ** 2) if a < e else hw * math.sqrt(max(0, 1 - ((a - e) / (1 - e)) ** 2.3))
rise = lambda t: .045 * max(0, (abs(t) - .74) / .26) ** 1.7
ts = [-1 + 2 * i / 56 for i in range(57)]; verts, faces, fm = [], [], []
for t in ts:
    w = max(half_width(t), .004); z = lo[2] + rise(t) ; y = mid[1] + t * hl
    verts += [(mid[0] - w, y, z + .004), (mid[0] - w, y, z + .013), (mid[0] - w * .955, y, z + .0165), (mid[0] + w * .955, y, z + .0165), (mid[0] + w, y, z + .013), (mid[0] + w, y, z + .004), (mid[0], y, z)]
for j in range(56):
    for i in range(7):
        a = j * 7; faces.append((a + i, a + (i + 1) % 7, a + 7 + (i + 1) % 7, a + 7 + i)); fm.append(0 if i == 2 else 2 if i in (5, 6) else 1)
me = bpy.data.meshes.new('BOARD_snowboard'); me.from_pydata(verts, [], faces)
me.materials.append(material('SHEET_board', bi, .45))
for n_, c in (('SHEET_board_edge', lin('c9c9cf')), ('SHEET_board_base', lin('2a2a30'))):
    m_ = bpy.data.materials.new(n_); m_.use_nodes = True; p_ = m_.node_tree.nodes['Principled BSDF']; p_.inputs['Base Color'].default_value = (*c, 1); p_.inputs['Roughness'].default_value = .5; me.materials.append(m_)
u = me.uv_layers.new(name='UVMap')
for p, k in zip(me.polygons, fm):
    p.material_index = k
    for l in p.loop_indices:
        v = me.vertices[me.loops[l].vertex_index].co; u.data[l].uv = ((v.x - mid[0]) / (2 * hw) + .5, (v.y - lo[1]) / (2 * hl))
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
board_old.data = me

for db in (bpy.data.meshes, bpy.data.materials, bpy.data.images):
    for x in list(db):
        if not x.users: db.remove(x)
rig.data.pose_position = 'POSE'
if LAB: lab_clips.build(rig)
else: rider_clips.build(rig)
walk_clips.build(rig, LAB)
tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=OUT + '.blend', compress=True)
bpy.ops.export_scene.gltf(filepath=OUT + '.glb', export_format='GLB', export_lights=False, export_cameras=False, export_animations=True, export_animation_mode='ACTIONS',
                          export_vertex_color='MATERIAL', export_yup=True, export_image_format='JPEG', export_image_quality=90)
print('built', OUT, 'triangles', tris)
