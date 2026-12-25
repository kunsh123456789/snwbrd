"""What her costumes are made with (tools/costumes.py): her body, sculpted in Blender, and a tailor that cuts cloth to it.

All of it is in her own space as the game has it, in her rest pose: metres, y up, +z the way she faces, +x her left, arms out.
"""
import bpy, bmesh, math, os
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

HERE = os.path.dirname(os.path.abspath(__file__)); MODELS = os.path.join(HERE, '..', 'assets', 'models')
TAU = math.tau
def sm(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def lerp(a, b, k): return a + (b - a) * k
def table(rows, at):
    """The row for `at` in a list of rows, between two if need be."""
    r = np.array(sorted(rows), float); return [np.interp(at, r[:, 0], r[:, i]) for i in range(1, r.shape[1])]

# ------------------------------------------------------------------ simple solids: (points, triangles)
def fan(q):  # quads and triangles to triangles
    out = []
    for f in q: out += [(f[0], f[i], f[i + 1]) for i in range(1, len(f) - 1)]
    return out
def outward(V, F):
    """Right side out."""
    V = np.asarray(V, float); F = np.asarray(F, int); a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
    return (V, F[:, ::-1].copy()) if np.einsum('ij,ij->i', a, np.cross(b, c)).sum() < 0 else (V, F)
def loft(rings, caps=True):
    """Rings of equal length, skinned over."""
    n = len(rings[0]); V = [p for r in rings for p in r]; F = []
    for j in range(len(rings) - 1):
        for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; F.append((a, b, b + n, a + n))
    if caps:
        for j in (0, len(rings) - 1): V.append(tuple(np.mean(rings[j], axis=0))); k = len(V) - 1; F += [(k, j * n + (i + 1) % n, j * n + i) if j == 0 else (k, j * n + i, j * n + (i + 1) % n) for i in range(n)]
    return outward(V, fan(F)) if caps else (np.array(V, float), np.array(fan(F), int))
def sheet(rows):
    """Rows of points, open at the sides."""
    n = len(rows[0]); V = np.array([p for r in rows for p in r], float); return V, np.array(fan([(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(rows) - 1) for i in range(n - 1)]), int)
def curve(pts, n):
    """A smooth line through points, `n` of them, evenly along it."""
    p = np.array(pts, float); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    for i in range(1, len(q) - 2):
        for t in np.linspace(0, 1, 24, endpoint=False): out.append(.5 * ((2 * q[i]) + (-q[i - 1] + q[i + 1]) * t + (2 * q[i - 1] - 5 * q[i] + 4 * q[i + 1] - q[i + 2]) * t * t + (-q[i - 1] + 3 * q[i] - 3 * q[i + 1] + q[i + 2]) * t ** 3))
    out = np.array(out + [p[-1]]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(out, axis=0), axis=1))]; at = np.linspace(0, s[-1], n); return np.stack([np.interp(at, s, out[:, k]) for k in range(3)], 1)
def tube(pts, r, sides=8, flat=1., face=None, n=None):
    """A tube along a line; `r` a radius or one for each point, `flat` how thick it is for its width, `face` which way its flat side looks."""
    p = curve(pts, n) if n else np.array(pts, float); m = len(p); r = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(r)), r) if np.ndim(r) else np.full(m, r); rings = []; up = None
    for i in range(m):
        t = p[min(m - 1, i + 1)] - p[max(0, i - 1)]; t /= np.linalg.norm(t) + 1e-12; f = np.array(face(p[i]) if callable(face) else face[i] if np.ndim(face) == 2 else face, float) if face is not None else up if up is not None else np.array([0, 0, 1.]) if abs(t[2]) < .8 else np.array([1., 0, 0])
        f = f - t * f.dot(t); f /= np.linalg.norm(f) + 1e-12; up = f; w = np.cross(t, f)
        rings.append([p[i] + (w * math.cos(a) + f * math.sin(a) * flat) * max(r[i], 1e-4) for a in np.arange(sides) / sides * TAU])
    return loft(rings)
def even(p, times):
    for _ in range(times): p = np.vstack([p[:1], .25 * p[:-2] + .5 * p[1:-1] + .25 * p[2:], p[-1:]])
    return p
def ball(r, at=(0, 0, 0), scale=(1, 1, 1), n=10): return loft([[(at[0] + scale[0] * r * math.sin(u) * math.cos(v), at[1] + scale[1] * r * math.cos(u), at[2] + scale[2] * r * math.sin(u) * math.sin(v)) for v in np.arange(n * 2 - 4) / (n * 2 - 4) * TAU] for u in np.linspace(.12, math.pi - .12, n)])
def box(size, bevel=.004, seg=2):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); [setattr(v, 'co', Vector(v.co[i] * size[i] for i in range(3))) for v in bm.verts]
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg, affect='EDGES', profile=.6)
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.verts.index_update(); r = np.array([v.co[:] for v in bm.verts]), np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); return outward(*r)
def cyl(r, h, sides=16, bevel=0, r2=None):
    """Standing on y, its middle at 0."""
    r2 = r if r2 is None else r2; b = bevel; rows = [(-h / 2, r - b), (-h / 2 + b, r), (h / 2 - b, r2), (h / 2, r2 - b)] if b else [(-h / 2, r), (h / 2, r2)]
    return loft([[(q * math.sin(a), y, q * math.cos(a)) for a in np.arange(sides) / sides * TAU] for y, q in rows])
def torus(R, r, n=24, m=8, sx=1, sy=1): p = [(math.cos(a) * R * sx, math.sin(a) * R * sy, 0) for a in np.arange(n) / n * TAU]; V = []; F = []; \
    [V.append((q[0] * (1 + r / R * math.cos(b)), q[1] * (1 + r / R * math.cos(b)), r * math.sin(b))) for q in p for b in np.arange(m) / m * TAU]; \
    [F.append((i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m)) for i in range(n) for j in range(m)]; return outward(V, fan(F))
def rot(m, x=0, y=0, z=0):
    V, F = m; V = np.array(V, float)
    for ang, (i, j) in ((x, (1, 2)), (y, (2, 0)), (z, (0, 1))):
        if ang: c, s = math.cos(ang), math.sin(ang); a, b = V[:, i].copy(), V[:, j].copy(); V[:, i], V[:, j] = a * c - b * s, a * s + b * c
    return V, F
def move(m, *at): return m[0] + np.array(at if len(at) == 3 else at[0], float), m[1]
def size(m, *k): return outward(m[0] * np.array(k, float), m[1]) if np.prod(k) > 0 else (m[0] * np.array(k, float), m[1][:, ::-1].copy())
def flip(m): return m[0] * np.array([-1., 1, 1]), m[1][:, ::-1].copy()
def join(*ms):
    V, F, n = [], [], 0
    for v, f in ms: V.append(v); F.append(np.asarray(f) + n); n += len(v)
    return np.vstack(V), np.vstack(F)

# ------------------------------------------------------------------ Blender's part
def obj(V, F, name='x'):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in V], [], [tuple(map(int, f)) for f in F]); me.update(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def read(o):
    d = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(d); me = e.to_mesh(); me.calc_loop_triangles()
    V = np.array([v.co[:] for v in me.vertices]); F = np.array([t.vertices[:] for t in me.loop_triangles], int); e.to_mesh_clear(); return V, F
def gone(o): me = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
def unfold(V, F, times=30):
    """Slivers that were folded over when it was thinned out, laid flat again."""
    V = V.copy(); e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); e = np.vstack([e, e[:, ::-1]]); many = np.bincount(e[:, 0], minlength=len(V))[:, None]
    for _ in range(times):
        n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-15; odd = (n[:, None] * normals(V, F)[F]).sum(2).min(1) < .3
        if not odd.any(): break
        q = np.zeros_like(V); np.add.at(q, e[:, 0], V[e[:, 1]]); at = np.unique(F[odd]); V[at] = .5 * V[at] + .5 * (q / many)[at]
    return V

def melt(m, voxel=.005, soft=6, tris=None, blend=None):
    """Everything given, grown together into one skin. `blend`: how much further each place is smoothed, 0 to 1."""
    o = obj(*m); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = soft
    if blend:
        V, F = read(o); gone(o); e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); many = np.bincount(e[:, 0], minlength=len(V)); k = blend(V)[:, None]
        for _ in range(130): V = V + k * .5 * (np.stack([np.bincount(e[:, 0], V[e[:, 1], c], len(V)) for c in range(3)], 1) / many[:, None] - V)
        o = obj(V, F)
    if tris: V, F = read(o); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, tris / len(F))
    out = read(o); gone(o); return (unfold(*out), out[1]) if tris else out
def cloth(m, pin, solid, frames=45, stiff=8, mass=.25, air=2, gap=.006, shrink=0):
    """Let it hang from the points in `pin` (0 to 1 for each) over what is `solid`."""
    sc = bpy.context.scene; sc.gravity = (0, -9.81, 0); sc.frame_start = 1; sc.frame_end = frames; o = obj(*m); c = obj(*solid); k = c.modifiers.new('c', 'COLLISION'); c.collision.thickness_outer = gap; c.collision.cloth_friction = 4
    g = o.vertex_groups.new(name='pin'); [g.add([i], float(w), 'REPLACE') for i, w in enumerate(pin) if w > 0]; q = o.modifiers.new('cloth', 'CLOTH'); s = q.settings; s.vertex_group_mass = 'pin'; s.quality = 7; s.mass = mass; s.air_damping = air; s.bending_stiffness = stiff * .1; s.tension_stiffness = s.compression_stiffness = 25; s.shear_stiffness = 12; s.shrink_min = shrink
    q.collision_settings.distance_min = gap; q.collision_settings.use_self_collision = False; q.point_cache.frame_start = 1; q.point_cache.frame_end = frames
    for f in range(1, frames + 1): sc.frame_set(f)
    out = read(o)[0]; gone(o); gone(c); sc.frame_set(1); return out, np.asarray(m[1])
def normals(V, F):
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); out = np.zeros_like(V); [np.add.at(out, F[:, k], n) for k in range(3)]; return out / (np.linalg.norm(out, axis=1, keepdims=True) + 1e-15)

# ------------------------------------------------------------------ her body
def oval(cx, y, cz, w, f, b, n=28, k=2.25, tilt=0):
    out = []
    for a in np.arange(n) / n * TAU: s, c = math.sin(a), math.cos(a); d = (f if c > 0 else b) * math.copysign(abs(c) ** (2 / k), c); out.append((cx + w * math.copysign(abs(s) ** (2 / k), s), y + tilt * d, cz + d))
    return out
TORSO = [  # height, middle, half width, front, back: a ribcage, a waist, and hips about as wide as her shoulders; the small of her back is hollow
    (.832, -.002, .050, .046, .056), (.855, -.004, .125, .070, .090), (.885, -.006, .160, .084, .104), (.920, -.006, .172, .088, .108), (.960, -.003, .165, .086, .099), (1.000, .002, .146, .083, .083), (1.040, .006, .122, .079, .069), (1.080, .009, .104, .075, .061), (1.115, .010, .097, .073, .060),
    (1.150, .008, .099, .075, .064), (1.190, .003, .108, .079, .071), (1.235, -.003, .120, .082, .081), (1.280, -.009, .130, .083, .088), (1.325, -.014, .137, .081, .092), (1.370, -.017, .142, .076, .091), (1.405, -.018, .143, .068, .087), (1.435, -.018, .131, .058, .080), (1.460, -.018, .104, .051, .070), (1.480, -.018, .075, .047, .060), (1.497, -.017, .055, .045, .052)]
NECK = [(1.45, -.018, .056, .046, .052), (1.480, -.017, .0475, .044, .048), (1.505, -.015, .0430, .042, .046), (1.540, -.012, .0420, .042, .046), (1.585, -.008, .0420, .043, .047)]
LEG = [  # height, half width, front, back
    (.920, .070, .070, .084), (.880, .080, .080, .092), (.840, .0840, .086, .090), (.780, .0810, .086, .083), (.700, .0725, .081, .075), (.620, .0635, .071, .066), (.560, .0555, .061, .057), (.510, .0495, .056, .048), (.470, .0465, .050, .046), (.425, .0490, .044, .060), (.375, .0530, .042, .072), (.335, .0515, .040, .070), (.275, .0420, .037, .055), (.210, .0325, .034, .041), (.155, .0275, .031, .034), (.110, .0295, .035, .039), (.075, .030, .040, .044)]
# Where the bones of her arm are in these: higher and longer than under her winter jacket. The game moves them there: src/wardrobe/sewn.js. The left one; the wrist is as far down as it was
ARMS = {'upper_arm': (.163, 1.412, 0), 'forearm': (.447, 1.384, -.013), 'hand': (.730, 1.356, 0), 'fingers': (.833, 1.310, 0), 'tips': (.855, 1.292, 0), 'thumb': (.767, 1.332, .035)}
ARM = [  # along x: radius up and down, radius front and back
    (.135, .038, .038), (.165, .0480, .0465), (.200, .0485, .0465), (.250, .0440, .0430), (.320, .0400, .0395), (.390, .0360, .0370), (.430, .0322, .0345), (.455, .0322, .0355), (.490, .0360, .0385), (.530, .0372, .0395), (.590, .0332, .0355), (.650, .0272, .0300), (.700, .0222, .0265), (.735, .0205, .0265)]
def leg_mid(y): return float(np.interp(y, [.12, .5, .92], [.140, .114, .090])), float(np.interp(y, [.08, .30, .5, .92], [-.006, -.010, 0, 0]))
ARM_LINE = [.10, .163, .447, .730], [1.424, 1.414, 1.385, 1.356]
def arm_mid(x): return float(np.interp(x, *ARM_LINE))
FOOT = [  # along z: height of the top, half width, middle
    (-.080, .050, .018, .141), (-.070, .078, .028, .141), (-.045, .110, .032, .141), (-.010, .122, .034, .141), (.025, .112, .035, .142), (.055, .092, .038, .143), (.090, .070, .042, .145), (.122, .050, .043, .145), (.146, .034, .040, .144), (.158, .026, .030, .143)]
TOES = [(.112, .0145, .186), (.1325, .0110, .189), (.1505, .0102, .183), (.1665, .0096, .174), (.1805, .0092, .162)]    # where across, how thick, how far
def hand():
    """Her left hand, a little curled."""
    parts = []; W = np.array([.730, 1.356, 0]); K = np.array(ARMS['fingers']); K[2] = 0; d = (K - W) / np.linalg.norm(K - W); up = np.array([-d[1], d[0], 0]); k = 1.1
    parts.append(loft([[W + d * t * k + up * (math.sin(a) * h * k) + np.array([0, 0, (math.cos(a) * w + cz) * k]) for a in np.arange(16) / 16 * TAU] for t, w, h, cz in ((-.02, .024, .020, 0), (.01, .0255, .0190, .001), (.04, .036, .0180, .003), (.07, .042, .0160, .002), (.092, .042, .0130, 0), (.100, .037, .0095, 0))]))
    for z, l in ((.0345, .92), (.0117, 1.03), (-.0111, .96), (-.0335, .76)):
        a = K + np.array([-.012, .003, z]); b = a + np.array([.037, -.021, z * .10]) * l; c = b + np.array([.021, -.026, z * .02]) * l; e = c + np.array([.006, -.024, 0]) * l; parts.append(tube([a, b, c, e], [.0100, .0096, .0088, .0060], 10, n=11))
    parts.append(tube([W + np.array(q) * k for q in ((.015, -.010, .016), (.037, -.022, .038), (.063, -.040, .055), (.079, -.063, .061))], [.0180, .0150, .0118, .0070], 10, n=9)); return join(*parts)
CHEST = 8      # how full her chest is, 1 to 10: 1 is slight, 10 as full as looks natural on her
SEAT = 6       # the same for how full she is behind
WAIST = 10     # how narrow her waist is, 1 straight to 10 narrow
THIGH = 10     # how full her thighs are, 1 slim to 10 full. Her hips go with them: an hourglass, widest at the hip and in again to the knee
def body(tris=12500, chest=None, seat=None, waist=None, thigh=None):
    wk = (5 - (WAIST if waist is None else waist)) * .027; tk = ((THIGH if thigh is None else thigh) - 4) * .029
    TORSO = [(y, cz, w * (1 + wk * math.exp(-((y - 1.115) / .075) ** 2) + tk * .36 * math.exp(-((y - .905) / .075) ** 2)), f * (1 + wk * .45 * math.exp(-((y - 1.115) / .075) ** 2)), b * (1 + wk * .45 * math.exp(-((y - 1.115) / .075) ** 2))) for y, cz, w, f, b in globals()['TORSO']]
    full = lambda y: tk * float(sm(.52, .82, y)); LEG = [(y, w * (1 + full(y) * .62), f * (1 + full(y) * .8), b * (1 + full(y) * .8)) for y, w, f, b in globals()['LEG']]
    b = ((SEAT if seat is None else seat) - 1) / 9
    c = ((CHEST if chest is None else chest) - 1) / 9; bust = tube([(.066, 1.415 - .004 * c, .012 + .004 * c), (.061 + .002 * c, 1.350 - .004 * c, .026 + .016 * c), (.057 + .005 * c, 1.290 - .006 * c, .040 + .026 * c), (.056 + .005 * c, 1.262 - .008 * c, .034 + .022 * c)], [.040 + .004 * c, .062 + .010 * c, .074 + .012 * c, .058 + .012 * c], 18, n=9)
    parts = [loft([oval(0, y, cz, w, f, b, 40, 2.25) for y, cz, w, f, b in even(np.array([[y, *table(TORSO, y)] for y in np.linspace(TORSO[0][0], TORSO[-1][0], 44)]), 1)]), loft([oval(0, y, cz, w, f, b, 28, 2.05) for y, cz, w, f, b in NECK])]
    fine = lambda rows, n: [(at, *table(rows, at)) for at in np.linspace(min(r[0] for r in rows), max(r[0] for r in rows), n)]
    for s in (1, -1):
        side = [bust, tube([(.060, 1.035, -.018), (.072, .960, -.040 - .014 * b), (.078, .905, -.046 - .022 * b), (.088, .840 - .002 * b, -.030 - .012 * b), (.094, .760, -.014)], [.052, .080 + .010 * b, .090 + .013 * b, .080 + .009 * b, .064 + .002 * b], 18, n=11), ball(.049, (.160, 1.424, -.006), (1.0, .96, .98), 14), tube([(.020, 1.486, -.020), (.080, 1.458, -.014), (.150, 1.430, -.006)], [.033, .040, .044], 14, n=9), ball(.019, (.450, 1.383, -.022), (1.3, .95, .9), 10)]  # chest, seat, shoulder, elbow
        side.append(loft([oval(leg_mid(y)[0] - full(y) * .022, y, leg_mid(y)[1], w, f, b, 28, 2.08) for y, w, f, b in even(np.array(fine(LEG, 34)), 1)]))
        side.append(loft([[(x, arm_mid(x) + math.cos(a) * h, math.sin(a) * w) for a in np.arange(20) / 20 * TAU] for x, h, w in even(np.array(fine(ARM, 30)), 1)])); side.append(hand())
        side.append(loft([[(cx + w * math.copysign(abs(math.sin(a)) ** .8, math.sin(a)), max(.010, top * .5 + top * .5 * math.cos(a) * 1.02), z) for a in np.arange(24) / 24 * TAU] for z, top, w, cx in FOOT]))
        side += [tube([(x, .016, .130), (x, .0175, (.130 + z) / 2), (x, .0135, z - r * .4), (x, .010, z)], [r, r * .95, r * 1.02, r * .5], 9, n=9) for x, r, z in TOES]; m = join(*side); parts.append(m if s > 0 else flip(m))
    parts.append(ball(.062, (0, 1.310, .034 + .020 * c), (1.1, 1.25, .86), 12)); parts.append(ball(.060, (0, .935, -.042), (1.0, 1.0, .85), 12))
    return melt(join(*parts), .0036, 7, tris, lambda P: sm(.74, .82, P[:, 1]) * (1 - sm(.24, .32, np.abs(P[:, 0]))))

HOLD = {}
def holds(P):
    """How much each bone has of points of her body: {bone: shares}."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; ax = np.abs(x); W = {}
    was = np.interp(ax, [0, .163, .447, .730, .833, .855, .950], [0, .160, .423, .685, .779, .799, .885]); arm_y = y - np.interp(ax, *ARM_LINE) + np.interp(was, [.10, .16, .423, .685], [1.392, 1.384, 1.346, 1.318]); trunk_y = y; far = sm(.16, .30, ax); y = np.where(ax > .3, arm_y, y); ax = lerp(ax, was, far)   # her arm as it is on her winter bones
    limb = sm(1.12, 1.25, trunk_y) * sm(.095, .150, ax); q = sm(.130, .205, ax + (trunk_y - 1.414) * -.10); r = sm(.385, .465, ax); h = sm(.665, .715, ax); tip = sm(.772, .792, ax) * (z < .046); end = sm(.797, .815, ax); th = sm(.022, .036, z) * sm(.712, .728, ax) * (1 - sm(.050, .060, y - np.interp(ax, [.70, .82], [1.25, 1.19]))) * (z > np.interp(ax, [.72, .78], [.024, .042]))
    crease = .832 + .112 * np.clip(ax / .15, 0, 1); leg = (1 - sm(crease - .06, crease + .055, y)) * sm(-.004, .030, ax); leg = np.where(y < .76, 1, leg); shin = 1 - sm(.445, .555, y); foot = 1 - sm(.085, .150, y)
    up = sm(1.03, 1.12, y); ch = sm(1.17, 1.28, y); neck = sm(1.468, 1.535, y) * (ax < .12); head = sm(1.550, 1.590, y); trunk = 1 - limb
    W['hips'] = trunk * (1 - up) * (1 - leg); W['spine'] = trunk * up * (1 - ch); W['chest'] = trunk * up * ch * (1 - neck); W['neck'] = trunk * neck * (1 - head); W['head'] = trunk * neck * head
    for s, on in (('L', x >= 0), ('R', x < 0)):
        g = trunk * (1 - up) * leg * on; W[f'thigh.{s}'] = g * (1 - shin); W[f'shin.{s}'] = g * shin * (1 - foot); W[f'foot.{s}'] = g * shin * foot; a = limb * on
        W[f'shoulder.{s}'] = a * (1 - q); W[f'upper_arm.{s}'] = a * q * (1 - r); W[f'forearm.{s}'] = a * q * r * (1 - h); k = a * q * r * h
        W[f'thumb.{s}'] = k * th; k = k * (1 - th); W[f'hand.{s}'] = k * (1 - tip); W[f'fingers.{s}'] = k * tip * (1 - end); W[f'tips.{s}'] = k * tip * end
    return W
def swings(P, lo=.62, hi=.98, much=.66):
    """Skirts swing with both legs."""
    k = (1 - sm(lo, hi, P[:, 1])) * much; s = sm(-.10, .10, P[:, 0]); return {'hips': 1 - k, 'thigh.L': k * s, 'thigh.R': k * (1 - s)}
def hangs(P, lo=1.44, hi=1.60, low='chest'):
    """Hair and hoods: from her head to her back."""
    k = sm(lo, hi, P[:, 1]); return {'head': k, low: 1 - k}

# Her head is a little bigger and lower in these than on her winter coat, whose collar hides how long her neck is. The game does the same to it: FIT in src/wardrobe/sewn.js
GROW, SINK, CHIN = 1.16, -.070, 1.60
def fit(P): P = np.array(P, float); return np.stack([P[..., 0] * GROW, CHIN + SINK + (P[..., 1] - CHIN) * GROW, P[..., 2] * GROW], -1)
def her_head():
    """Her head as she has it, in its place in these."""
    with bpy.data.libraries.load(os.path.join(MODELS, 'rider_sheet.blend')) as (a, b): b.objects = ['HEAD']
    o = b.objects[0]; m = o.matrix_world; me = o.data; me.calc_loop_triangles(); V = np.array([(m @ v.co)[:] for v in me.vertices]); return fit(np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1)), np.array([t.vertices[:] for t in me.loop_triangles], int)

# ------------------------------------------------------------------ the tailor
class Tailor:
    """One costume. Starts with bare skin; `layer` lays cloth on it, `add` gives it things."""
    def __init__(t, skin, base='#d3a084'):
        t.colors = []; t.extra = []; t.V, t.F = np.array(skin[0], float), np.array(skin[1], int); t.P = t.V.copy(); t.N = normals(t.V, t.F); t.C = np.full(len(t.F), t.ink(base, 'skin')); t._tree = None
    def ink(t, c, kind='cloth'):
        k = (c, kind); 
        if k not in t.colors: t.colors.append(k)
        return t.colors.index(k)
    def split(t, mark, at):
        """New points on the edges in `mark` ({edge: how far along}), and the triangles there cut to them."""
        if not mark: return
        keys = list(mark); a = np.array([k[0] for k in keys]); b = np.array([k[1] for k in keys]); k = np.array([mark[e] for e in keys])[:, None]; n = len(t.V); new = {e: n + i for i, e in enumerate(keys)}
        t.V = np.vstack([t.V, lerp(t.V[a], t.V[b], k)]); t.P = np.vstack([t.P, lerp(t.P[a], t.P[b], k)]); m = lerp(t.N[a], t.N[b], k); t.N = np.vstack([t.N, m / (np.linalg.norm(m, axis=1, keepdims=True) + 1e-12)])
        hit = np.zeros(n, bool); hit[a] = True; hit2 = np.zeros(n, bool); hit2[b] = True; near = (hit | hit2)[t.F].sum(1) >= 2; F, C = [], []
        for f, c in zip(t.F[near].tolist(), t.C[near].tolist()):
            e = [new.get((min(f[i], f[(i + 1) % 3]), max(f[i], f[(i + 1) % 3]))) for i in range(3)]; h = [i for i in range(3) if e[i] is not None]
            if not h: r = [f]
            elif len(h) == 1: i = h[0]; r = [[f[i], e[i], f[(i + 2) % 3]], [e[i], f[(i + 1) % 3], f[(i + 2) % 3]]]
            elif len(h) == 2:
                i = next(i for i in range(3) if e[i] is not None and e[(i + 1) % 3] is not None); A, B, D, p, q = f[i], f[(i + 1) % 3], f[(i + 2) % 3], e[i], e[(i + 1) % 3]
                r = [[p, B, q]] + ([[A, p, q], [A, q, D]] if np.sum((t.V[A] - t.V[q]) ** 2) < np.sum((t.V[p] - t.V[D]) ** 2) else [[A, p, D], [p, q, D]])
            else: r = [[f[0], e[0], e[2]], [e[0], f[1], e[1]], [e[2], e[1], f[2]], [e[0], e[1], e[2]]]
            F += r; C += [c] * len(r)
        t.F = np.vstack([t.F[~near], np.array(F, int).reshape(-1, 3)]); t.C = np.r_[t.C[~near], np.array(C, int)]; t._tree = None
    def edges(t, faces=None): e = np.sort(np.vstack([t.F[:, [0, 1]], t.F[:, [1, 2]], t.F[:, [2, 0]]] if faces is None else [faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]]), 1); return np.unique(e, axis=0)
    def layer(t, f, color, out=0, fine=.013, kind='cloth', only=None, wall=True, times=3, ease=0):
        """Cloth where f(P) > 0, `out` metres off what is under it (a number, or a function of P). `fine`: how closely its edge is followed; `only`: just over these colours."""
        ok = [i for i, (c, _) in enumerate(t.colors) if only is None or c in only]
        for _ in range(times):
            d = f(t.P); e = t.edges(t.F[np.isin(t.C, ok)]); a, b = d[e[:, 0]], d[e[:, 1]]; L = np.linalg.norm(t.V[e[:, 0]] - t.V[e[:, 1]], axis=1); m = f((t.P[e[:, 0]] + t.P[e[:, 1]]) / 2)
            off = np.abs(m - (a + b) / 2) / np.maximum(np.abs(a - b) / (L + 1e-9), .3)           # how far wrong a straight cut there would be
            near = (L > fine * .45) & (((a * b < 0) & (off > .0011)) | ((m * a < 0) & (m * b < 0)))
            for k in (.25, .75): q = f(lerp(t.P[e[:, 0]], t.P[e[:, 1]], k)); near |= (L > fine * .45) & (q * a < 0) & (q * b < 0)      # and nothing thin is missed
            if not near.any(): break
            t.split({(int(a), int(b)): .5 for a, b in e[near]}, None)
        d = f(t.P); e = t.edges(t.F[np.isin(t.C, ok)]); a, b = d[e[:, 0]], d[e[:, 1]]; cross = (a * b < 0); k = np.where(cross, a / np.where(a == b, 1, a - b), 0)
        for i in np.nonzero(cross & (k < .12))[0]: d[e[i, 0]] = 0
        for i in np.nonzero(cross & (k > .88))[0]: d[e[i, 1]] = 0
        a, b = d[e[:, 0]], d[e[:, 1]]; cross = a * b < 0; t.split({(int(p), int(q)): float(u / (u - v)) for (p, q), u, v in zip(e[cross], a[cross], b[cross])}, None)
        d = np.r_[d, np.zeros(len(t.V) - len(d))]; inside = d[t.F].sum(1) > 0
        inside &= np.isin(t.C, ok)
        c = t.ink(color, kind); t.C[inside] = c
        if callable(out) or out:
            F = t.F[inside]; ids = np.unique(F); new = np.full(len(t.V), -1); new[ids] = np.arange(len(ids)) + len(t.V); far = out(t.P[ids]) if callable(out) else out; far = np.broadcast_to(far, len(ids))[:, None]
            t.V = np.vstack([t.V, t.V[ids] + t.N[ids] * far]); t.P = np.vstack([t.P, t.P[ids]]); t.N = np.vstack([t.N, t.N[ids]]); t.F[inside] = new[F]
            if ease:                                                                            # cloth goes straight across a hollow
                G = new[F] - new[ids[0]]; n = len(ids); e = np.unique(np.sort(np.vstack([G[:, [0, 1]], G[:, [1, 2]], G[:, [2, 0]]]), 1), axis=0, return_counts=True); rim_ = np.zeros(n, bool); rim_[e[0][e[1] == 1].ravel()] = True; e = e[0]; many = np.bincount(e.ravel(), minlength=n)[:, None]; at = new[ids]; v = t.V[at]; base = t.V[ids]; m = t.N[ids]
                for _ in range(ease): q = np.zeros_like(v); np.add.at(q, e[:, 0], v[e[:, 1]]); np.add.at(q, e[:, 1], v[e[:, 0]]); q = np.where(rim_[:, None], v, .4 * v + .6 * q / many); v = base + m * np.maximum(((q - base) * m).sum(1), np.minimum(far[:, 0], .0035))[:, None]      # only ever outward: what is drawn on it stays where it is
                t.V[at] = v; k = np.zeros_like(t.V); g = normals(v, G); t.N[at] = np.where((g * m).sum(1, keepdims=True) > .2, g, m)
            if wall:
                h = {}; [h.__setitem__((f[i], f[(i + 1) % 3]), 1) for f in F.tolist() for i in range(3)]; rim = [(a, b) for a, b in h if (b, a) not in h]
                W = [q for a, b in rim for q in ((a, b, new[b]), (a, new[b], new[a]))]; t.F = np.vstack([t.F, np.array(W, int).reshape(-1, 3)[:, ::-1][:, [2, 1, 0]]]); t.C = np.r_[t.C, np.full(len(W), c)]
        t._tree = None; return t
    def keep(t, color): ok = [i for i, (c, _) in enumerate(t.colors) if c in color]; k = np.isin(t.C, ok); t.F, t.C = t.F[k], t.C[k]; return t
    # ---- where things go
    @property
    def tree(t):
        if t._tree is None: t._tree = BVHTree.FromPolygons([tuple(v) for v in t.V.tolist()], t.F.tolist())
        return t._tree
    def hit(t, frm, to, off=0):
        """The first of her met on the way from one place to another: (point, normal)."""
        a, b = Vector(map(float, frm)), Vector(map(float, to)); p, n, i, d = t.tree.ray_cast(a, (b - a).normalized()); 
        if p is None: p, n, i, d = t.tree.find_nearest(b)
        if n.dot(b - a) > 0: n = -n
        return np.array(p) + np.array(n) * off, np.array(n)
    def front(t, x, y, off=0, side=1): return t.hit((x, y, side), (x, y, 0), off)[0]
    def lie(t, pts, off=.002, n=None):
        """A line laid on her: every point moved to the nearest of her surface."""
        p = curve(pts, n) if n else np.array(pts, float); out = []
        for q in p: a, m, _, _ = t.tree.find_nearest(Vector(q.tolist())); m = m if (Vector(q.tolist()) - a).dot(m) >= -1e-6 or (Vector(q.tolist()) - a).length < 1e-5 else m; out.append(np.array(a) + np.array(m) * off)
        return np.array(out)
    def around(t, limb, at, a, tilt=0):
        """Where her skin or cloth is, that way (0 up or in front) from the middle of a limb: `limb` 'leg', 'arm' or 'waist'."""
        s, c = math.sin(a), math.cos(a)
        if limb == 'leg': y = at + tilt * c; m = np.array([leg_mid(y)[0], y, leg_mid(y)[1]]); d = np.array([s, 0, c])
        elif limb == 'arm': x = at + tilt * c; m = np.array([x, arm_mid(x), 0]); d = np.array([0, c, s])
        else: m = np.array([0, at + tilt * c, -.005]); d = np.array([s, 0, c])
        p, n, _, _ = t.tree.ray_cast(Vector(m.tolist()), Vector(d.tolist())); q = m
        while p is not None and (np.array(p) - m) @ d < .24:                                       # the outermost of what is there, but not her other leg
            q = np.array(p); 
            if n.dot(Vector(d.tolist())) > 0: break
            p, n, _, _ = t.tree.ray_cast(p + Vector((d * 1e-4).tolist()), Vector(d.tolist()))
        return q
    def hoop(t, limb, at, w, color, tilt=0, frm=0, to=TAU, n=22, thick=.45, both=True, hold=None, off=.0005):
        """A strap or a thread round a limb."""
        p = even(np.array([t.around(limb, at, a, tilt) for a in np.linspace(frm, to, n)]), 1); return t.add(tube(p, w, 4 if w < .004 else 6, thick, even(np.array([t.look(q) for q in p]), 2)), color, hold, 'cloth', both)
    def look(t, p): a, m, _, _ = t.tree.find_nearest(Vector([float(v) for v in p])); return np.array(m)
    def seat(t, m, frm, to, off=0, turn=0, up=(0, 1, 0)):
        """A thing whose back is at z = 0, set on her where that line meets her, its +z away from her."""
        p, z = t.hit(frm, to, off); u = np.array(up, float); u = u - z * u.dot(z); u /= np.linalg.norm(u); x = np.cross(u, z); c, s = math.cos(turn), math.sin(turn); x, u = x * c + u * s, u * c - x * s; return m[0] @ np.stack([x, u, z]) + p, m[1]
    def add(t, m, color, hold=None, kind='cloth', both=False):
        """`hold`: a bone, or a function giving shares; none: as the body does there. `both`: one on the other side too. `color` may be a function of where it is."""
        if callable(color):
            mid = np.asarray(m[0])[np.asarray(m[1])].mean(1); cs = np.array([color(*p) for p in mid]); 
            for c in dict.fromkeys(cs.tolist()): t.add((m[0], np.asarray(m[1])[cs == c]), c, hold, kind, both)
            return t
        t.extra.append((np.asarray(m[0], float), np.asarray(m[1], int), t.ink(color, kind), hold or holds)); 
        if both: h = hold.replace('.L', '.R') if isinstance(hold, str) else hold; t.add(flip(m), color, h, kind)
        return t
    def lay(t, pts, w, color, off=.002, thick=.35, n=None, sides=6, hold=None, both=False, kind='cloth'):
        """Piping, straps and thread along a line on her."""
        q = curve(pts, n) if n else np.array(pts, float); long = np.linalg.norm(np.diff(q, axis=0), axis=1).sum(); n = min(len(q), max(4, math.ceil(long / (.017 if w < .003 else .014)) + 1)); sides = 3 if w < .0018 else 4 if w < .0035 else min(sides, 6); p = even(t.lie(q, off, n), 3); return t.add(tube(p, w, sides, thick, even(np.array([t.look(q) for q in p]), 4)), color, hold, kind, both)
    def take(t, o, hold):
        """What another tailor made, as one of hers."""
        for i in np.unique(o.C): c, k = o.colors[i]; t.extra.append((o.V, o.F[o.C == i], t.ink(c, k), hold))
        t.extra += [(V, F, t.ink(*o.colors[c]), h) for V, F, c, h in o.extra]; return t
    # ---- the finished thing
    def slim(t, to=14000, keen=2.):
        """Fewer triangles where nothing happens: the edges of the cloth stay as they were cut."""
        used = np.unique(t.F); m = np.full(len(t.V), -1); m[used] = np.arange(len(used)); V, P, F = t.V[used], t.P[used], m[t.F]; e = np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); c = np.r_[t.C, t.C, t.C]; o = np.lexsort((e[:, 1], e[:, 0])); e, c = e[o], c[o]
        same = (e[1:] == e[:-1]).all(1); edge = np.zeros(len(V), bool); n = np.r_[False, same] | np.r_[same, False]; edge[e[~n].ravel()] = True; edge[e[1:][same & (c[1:] != c[:-1])].ravel()] = True
        q = obj(V, F); [q.data.materials.append(None) for _ in t.colors]; q.data.polygons.foreach_set('material_index', t.C.astype(np.int32)); g = q.vertex_groups.new(name='e'); g.add(np.nonzero(edge)[0].tolist(), 1, 'REPLACE'); g.add(np.nonzero(~edge)[0].tolist(), .0, 'REPLACE')
        d = q.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, to / len(F)); d.vertex_group = 'e'; d.invert_vertex_group = True; d.vertex_group_factor = keen; x = q.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = x.to_mesh(); me.calc_loop_triangles()
        W = np.array([v.co[:] for v in me.vertices]); G = np.array([a.vertices[:] for a in me.loop_triangles], int); C = np.array([a.material_index for a in me.loop_triangles]); x.to_mesh_clear(); gone(q)
        k = KDTree(len(V)); [k.insert(v, i) for i, v in enumerate(V.tolist())]; k.balance(); near = [k.find(v)[1] for v in W.tolist()]; t.V, t.P, t.F, t.C, t.N, t._tree = W, P[near], G, C, normals(W, G), None; return t
    def done(t, bones, crease=42):
        """(points, normals, colour, bones, shares, triangles), corners split where it is creased or changes colour."""
        used = np.unique(t.F); m = np.full(len(t.V), -1); m[used] = np.arange(len(used)); sets = [(t.V[used], t.P[used], m[t.F], t.C, holds)] + [(V, V, F, np.full(len(F), c), h) for V, F, c, h in t.extra]; out = []
        for i, (V, P, F, C, h) in enumerate(sets):
            lim = math.cos(math.radians(crease if not i else 78))
            if not len(F): continue
            fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); area = np.linalg.norm(fn, axis=1); good = area > 1e-10; F, C, fn, area = F[good], C[good], fn[good], area[good]; un = fn / area[:, None]
            W = {h: np.ones(len(V))} if isinstance(h, str) else h(P); names = list(W); w = np.stack([np.asarray(W[n], float) for n in names], 1); w = soften(w, F, len(V)) if h is holds else w
            top = np.argsort(-w, axis=1)[:, :4]; sw = np.take_along_axis(w, top, 1); sw = np.pad(sw, ((0, 0), (0, 4 - sw.shape[1]))); si = np.array([bones.index(n) for n in names])[top]; si = np.pad(si, ((0, 0), (0, 4 - si.shape[1]))); sw = sw / sw.sum(1, keepdims=True)
            at = [[] for _ in range(len(V))]; [at[v].append(i) for i, f in enumerate(F.tolist()) for v in f]; key = {}; idx = np.zeros_like(F); pv, pn, pc = [], [], []
            for i, f in enumerate(F.tolist()):
                for k, v in enumerate(f):
                    near = at[v]; q = un[near] @ un[i] > lim; s = fn[near][q].sum(0); s /= np.linalg.norm(s) + 1e-15; j = (v, int(C[i]), *np.round(s * 3.4).astype(int).tolist())
                    if j not in key: key[j] = len(pv); pv.append(v); pn.append(s); pc.append(int(C[i]))
                    idx[i, k] = key[j]
            out.append((V[pv], np.array(pn), np.array(pc), si[pv], sw[pv], idx))
        n = np.cumsum([0] + [len(o[0]) for o in out]); return [np.concatenate([o[i] for o in out]) for i in range(5)] + [np.vstack([o[5] + k for o, k in zip(out, n)])]
def soften(w, F, n, times=3):
    """Shares that change gently from one point to the next."""
    e = np.unique(np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0); c = np.bincount(e.ravel(), minlength=n)[:, None] + 1e-9
    for _ in range(times): s = np.zeros_like(w); np.add.at(s, e[:, 0], w[e[:, 1]]); np.add.at(s, e[:, 1], w[e[:, 0]]); w = np.where(c > .5, .5 * w + .5 * s / c, w)
    return w
