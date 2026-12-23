"""Her costumes, modelled in Blender: one body for them all, cloth cut to it, and skirts that have really hung.

    python tools/costumes.py [name ...]     writes assets/models/costumes.json (only the ones named, if any)   (needs: pip install bpy)

What each is made with is in costume_kit.py; the game reads them in src/wardrobe/sewn.js.
"""
import base64, json, sys, time, zlib
from costume_kit import *
SETS = {}
def costume(f): SETS[f.__name__] = f; return f
bpy.ops.wm.read_factory_settings(use_empty=True)
SKIN = body(); HEAD = her_head()

X, Y, Z = (lambda P: np.abs(P[:, 0])), (lambda P: P[:, 1]), (lambda P: P[:, 2])
FAR = 9.
# ------------------------------------------------------------------ shapes on her: each a function of points, above 0 inside
def both(*f): return lambda P: np.minimum.reduce([g(P) for g in f])
def any_(*f): return lambda P: np.maximum.reduce([g(P) for g in f])
def out_of(f): return lambda P: -f(P)
def high(a, b): return lambda P: np.minimum(Y(P) - a, b - Y(P))
def along(a, b): return lambda P: np.minimum(X(P) - a, b - X(P))                      # up her arms
trunk = lambda P: .155 + .3 * np.clip(1.30 - Y(P), 0, .4) - X(P)
sleeve = lambda P: np.minimum(X(P) - np.interp(Y(P), [1.24, 1.34, 1.45], [.150, .148, .138]), Y(P) - 1.17)
frontal = lambda P: Z(P) + .012
left, right = (lambda P: P[:, 0]), (lambda P: -P[:, 0])
def line(pts): p = np.array(pts, float); return lambda v: np.interp(v, p[:, 0], p[:, 1])
def under(pts): f = line(pts); return lambda P: f(X(P)) - Y(P)
def within(pts): f = line(pts); return lambda P: f(Y(P)) - X(P)
def dash(a, b, wa, wb):                                                                  # a stroke from one place to another on her front, tapering
    a, b = np.array(a, float), np.array(b, float)
    def f(P): q = np.stack([X(P), Y(P)], 1); d = b - a; k = np.clip((q - a) @ d / d.dot(d), 0, 1); return wa + (wb - wa) * k - np.linalg.norm(q - a - k[:, None] * d, axis=1)
    return f
def round_leg(P): c = np.interp(Y(P), [.12, .5, .92], [.140, .114, .087]); return np.arctan2(X(P) - c, Z(P))    # 0 in front, + outside
def round_arm(P): return np.arctan2(Z(P), Y(P) - np.interp(X(P), [.10, .16, .423, .685], [1.392, 1.384, 1.346, 1.318]))
def stripes(f, each, much): return lambda P: much * each / 2 - np.abs((f(P) / each) % 1 - .5) * each
legs_ = lambda a, b: both(high(a, b), lambda P: .3 - X(P))
folds = lambda P, k=1: k * (.35 * np.sin(Y(P) * 95 + 3 * np.sin(round_leg(P) * 2)) + .4 * np.sin(round_leg(P) * 5 + Y(P) * 22) + .25 * np.sin(Y(P) * 47 - round_leg(P) * 3))
creases = lambda P: .5 * np.sin(X(P) * 85 + 2.5 * np.sin(round_arm(P) * 2)) + .5 * np.sin(round_arm(P) * 4 + X(P) * 30)

# ------------------------------------------------------------------ cloth that isn't cut close
def quilt(rows, n, m):
    """A smooth sheet through a net of points."""
    g = np.stack([curve(r, m) for r in rows]); return np.stack([curve(g[:, i], n) for i in range(m)], 1)
def skirt(top, to, wide, gap=0, n=12, sides=56, out=.012, fold=.0, folds=9, back=1., dip=None, deep=.88):
    """Rows of points round her from her waist down."""
    rows = []
    for j in range(n + 1):
        k = j / n; y0 = lerp(top, to, k); row = []
        for a in np.linspace(gap / 2, TAU - gap / 2, sides + 1):
            y = y0 + (dip(a) * k if dip else 0); cz, w, f, b = table(TORSO, max(.88, y)); W = lerp(w + out, wide, k ** .8); D = lerp((f if math.cos(a) > 0 else b) + out, wide * deep * (1 if math.cos(a) > 0 else back), k ** .8); q = 1 + fold * k * math.cos(a * folds)
            row.append((math.sin(a) * W * q, y, cz * (1 - k) + math.cos(a) * D * q))
        rows.append(row)
    return np.array(rows)
def hung(rows, body_, hold=2, **how):
    """The same, after it has fallen."""
    m = sheet(rows); n = rows.shape[1]; pin = np.zeros(len(m[0])); pin[:n * hold] = 1; V, F = cloth(m, pin, body_, **how); return V.reshape(rows.shape)
def over(rows, m, off):
    """Pushed out to lie on what is under it."""
    tree = BVHTree.FromPolygons([tuple(v) for v in m[0].tolist()], m[1].tolist()); out = rows.copy()
    for i in np.ndindex(rows.shape[:2]):
        q = rows[i]; o = np.array([0, q[1], -.004]); d = q - o; R = np.linalg.norm(d); d /= R; far = 0; at = Vector((o + d * .45).tolist()); p = tree.ray_cast(at, Vector((-d).tolist()))[0]
        if p is not None: far = (np.array(p) - o) @ d
        out[i] = o + d * max(R, far + off)
    return out
def lined(t, rows, color, hold, inside=None, thick=.004):
    """A sheet with a back to it."""
    V, F = sheet(rows); V, F = (V, F) if np.einsum('ij,ij->', normals(V, F), V - V.mean(0)) > 0 else (V, F[:, ::-1]); N = normals(V, F); t.add((V, F), color, hold); t.add((V - N * thick, F[:, ::-1]), inside or color, hold)
def hem(t, pts, w, color, hold, flat=.7, lumpy=0, n=None):
    p = curve(pts, n) if n else np.asarray(pts); t.add(tube(p, w * (1 + lumpy * np.sin(np.arange(len(p)) * 2.4)), 6, flat), color, hold)

# ------------------------------------------------------------------ shoes, straps and such
def sole(t, color, high_=.022, wide=.004, heel=0, tread=None):
    z = np.linspace(-.084, .180, 22); rows = np.array(FOOT); w = np.interp(z, rows[:, 0], rows[:, 2]) + wide; cx = np.interp(z, rows[:, 0], rows[:, 3]); w[[0, -1]] *= .55; w[[1, -2]] *= .92
    ring = lambda y, d: [(cx[i] + w[i] - d, y, z[i]) for i in range(22)] + [(cx[i] - w[i] + d, y, z[i]) for i in range(21, -1, -1)]
    t.add(loft([ring(-.003, .004), ring(.002, 0), ring(high_ - .003, 0), ring(high_, .003)]), color, 'foot.L', both=True)
    if tread: t.add(loft([ring(high_ * .40, -.0012), ring(high_ * .62, -.0012)]), tread, 'foot.L', both=True)
def laces(t, color, n=5, lo=(.108, .066), hi=(.036, .118), r=.0026):
    at = lambda k, s: (.143 + s * .013, lerp(lo[1], hi[1], k) + .012, lerp(lo[0], hi[0], k))
    for i in range(n): a, b = i / n, (i + .8) / n; t.lay([at(a, -1), at((a + b) / 2, 0), at(b, 1)], r, color, .002, .7, 7, 5, both=True); t.lay([at(a, 1), at((a + b) / 2, 0), at(b, -1)], r, color, .003, .7, 7, 5, both=True)
    for s in (-1, 1): t.lay([at(1, 0), at(.98, s * 1.2), at(.80, s * 1.7), at(.90, s * .7), at(1, 0)], r * .9, color, .004, .7, 12, 5, both=True)
def sneakers(t, color, toe='#f4f2ee', bottom='#f4f2ee', lace='#f7f5f2', high_=.150, band=None):
    t.layer(both(lambda P: high_ + .10 * np.clip(-Z(P) - .02, 0, .05) - Y(P)), color, .004); t.layer(both(lambda P: Z(P) - .138 - .25 * (X(P) - .143) ** 2 / .04, lambda P: .066 - Y(P)), toe, .0025)
    t.layer(both(lambda P: high_ - .008 - Y(P), lambda P: Y(P) - high_ + .016), toe, .001, only=[color]); sole(t, bottom, .024, .005, tread=band); laces(t, lace)
def pouch(t, a, y, size_, color, flap, hold, off=0, turn=0):
    w, h, d = size_; m = move(box((w, h, d), .005), 0, 0, d / 2 + .001); f = move(box((w * 1.06, h * .42, d * 1.10), .004), 0, h * .31, d / 2 + .001); s = move(cyl(.0055, .004, 10, .001), 0, 0, 0); s = move(rot(s, x=math.pi / 2), 0, h * .18, d * 1.10)
    for m_, c in ((m, color), (f, flap), (s, '#e9e2d6')): t.add(t.seat(m_, (math.sin(a) * .6, y, math.cos(a) * .6), (0, y, 0), off, turn), c, hold)
def buckle(t, y, w, h, color, off, hold, r=.0035, x=0):
    p, z = t.hit((x, y, .6), (x, y, 0), off); fr = [(w, h), (-w, h), (-w, -h), (w, -h), (w, h), (-w, h)]; t.add(move(tube([(a, b, 0) for a, b in fr[:5]], r, 6), *p), color, hold); t.add(move(box((.004, h * 1.7, .004), .001), p[0], p[1], p[2] + .002), color, hold)
def on_head(m): return fit(m[0]), m[1]

# ------------------------------------------------------------------ hair
HL = [(0, 1.800), (.35, 1.800), (.75, 1.785), (1.05, 1.745), (1.30, 1.690), (1.55, 1.672), (1.8, 1.665), (2.3, 1.645), (3.15, 1.625)]
way = lambda x, z: np.abs(np.arctan2(x, z + .005)); up_ = lambda y: CHIN + SINK + (np.asarray(y) - CHIN) * GROW
class Hair:
    """`at(turn, y, off)`: a place on her head, `turn` 0 at her forehead and + to her left, `y` as her head was made."""
    def __init__(h, t, tones, thick=.012, line_=HL): 
        h.t, h.tones, h.i = t, tones, 0; h.skull = Tailor(HEAD); f = line(line_); c = Tailor(HEAD); c.layer(lambda P: Y(P) - up_(f(way(P[:, 0], Z(P)))), tones[0] if not callable(tones[0]) else tones[0](2), lambda P: thick * (.80 + .20 * sm(0, .05, Y(P) - up_(f(way(P[:, 0], Z(P))))) + .10 * np.sin(way(P[:, 0], Z(P)) * 22)), kind='hair'); c.keep([tones[0] if not callable(tones[0]) else tones[0](2)]); t.take(c.slim(1100), 'head')
    def at(h, a, y, off=.012): y = float(up_(y)); p, n = h.skull.hit((math.sin(a) * .5, y, math.cos(a) * .5), (0, y, -.005), 0); d = np.array([math.sin(a), 0, math.cos(a)]); return p + d * off
    def lock(h, pts, w, hold='head', flat=.38, n=12, tone=None, prof=(.55, .95, 1, 1, .92, .74, .42, .04), sides=6, face=None):
        c = h.tones[h.i % len(h.tones)] if tone is None else h.tones[tone % len(h.tones)]; h.i += 1; mid = np.array([0, 0, -.005])
        def look(p): d = np.array([p[0], 0, p[2]]) - mid; return d / (np.linalg.norm(d) + 1e-9) + np.array([0, .9 * max(0, (p[1] - 1.80) / .06), 0])
        h.t.add(tube(pts, [w * k for k in prof], sides, flat, face or look, n), (lambda x, y, z: c(y)) if callable(c) else c, hold, 'hair')
def fringe(h, roots, w, seed=1):
    """Locks over her forehead: (where it starts, where it ends, how low)."""
    for a, b, y in roots: h.lock([h.at(a, 1.838, .010), h.at(lerp(a, b, .35), 1.812, .017), h.at(lerp(a, b, .75), lerp(1.80, y, .5), .017), h.at(b, y, .010)], w, n=9)

# ================================================================== a hero in a white hood
WEB = ('#f5f2f6', '#1a1820', '#df2f7c', '#8fdbe4', '#25b0a8')
def spider(t, masked):
    WHITE, BLACK, PINK, THREAD, TEAL = WEB; t.layer(lambda P: 1.63 - Y(P), WHITE, .0020, ease=6)
    side = within([(.70, FAR), (1.13, .175), (1.18, .122), (1.24, .108), (1.32, .096), (1.40, .080), (1.45, .060)])
    front_ = both(frontal, side, under([(0, 1.335), (.045, 1.432), (.060, 1.436), (.085, 1.375), (.2, 1.34), (.6, 1.3)])); back_ = both(out_of(frontal), side, under([(0, 1.452), (.022, 1.375), (.048, 1.450), (.060, 1.448), (.082, 1.360), (.2, 1.34), (.6, 1.3)])); low = both(lambda P: 1.14 - Y(P), lambda P: .25 - X(P))
    t.layer(any_(front_, back_, low), BLACK, .0022, fine=.007); 
    for z in (frontal, out_of(frontal)): t.layer(both(z, dash((.062, .985), (.118, 1.075), .001, .0095)), WHITE, .0008, fine=.006)
    for y, a in ((1.20, .9), (.99, .55)): t.lay([(x, y - .05 * a * abs(x) / .1, .3) for x in np.linspace(-.095, .095, 9)], .0012, '#34313d', .0006, .6, 24)
    t.lay([t.front(0, y) for y in np.linspace(1.32, .86, 12)], .0012, '#34313d', .0006, .6, 30)
    # her forearms: thread over pink, ending in points at the elbow
    tip = lambda P: .400 + .042 * np.abs(((round_arm(P) / TAU * 5) % 1) - .5) * 2; t.layer(both(lambda P: X(P) - tip(P), lambda P: .752 - X(P) + .25 * np.clip(-Z(P), 0, .05)), PINK, .0020, fine=.007)
    arm = lambda x, a: (x, arm_mid(x) + math.cos(a) * .06, math.sin(a) * .06)
    for a in np.arange(6) / 6 * TAU: t.lay([arm(x, a) for x in np.linspace(.43, .700, 9)], .0014, THREAD, .0006, .6, 18, 5, both=True)
    for x in np.linspace(.450, .690, 8): p = np.array([t.around('arm', x + .012 * abs(math.sin(u * 3)), u) for u in np.linspace(0, TAU, 25)]); t.add(tube(p, .0016, 3), THREAD, both=True)
    sneakers(t, TEAL, band='#df2f7c')
    for s in (1, -1): p = (s * .30, .102, -.005); t.add(t.seat(rot(cyl(.017, .004, 18, .001), x=math.pi / 2), p, (s * .14, .102, -.005), .001), WHITE, 'foot.L' if s > 0 else 'foot.R')
    # the hood
    net = [[(0, 1.905, .096), (.058, 1.880, .106), (.108, 1.800, .116), (.123, 1.705, .114), (.113, 1.605, .104), (.088, 1.525, .094), (.058, 1.462, .072)],
           [(0, 1.938, .020), (.074, 1.905, .020), (.134, 1.812, .022), (.146, 1.705, .020), (.130, 1.600, .018), (.120, 1.520, .022), (.128, 1.452, .022)],
           [(0, 1.918, -.075), (.070, 1.885, -.080), (.124, 1.795, -.086), (.134, 1.695, -.086), (.116, 1.592, -.080), (.106, 1.512, -.074), (.116, 1.446, -.060)],
           [(0, 1.862, -.146), (.034, 1.836, -.152), (.060, 1.770, -.162), (.066, 1.690, -.162), (.058, 1.592, -.148), (.054, 1.512, -.126), (.058, 1.440, -.112)]]
    L = np.array(net); R = L[::-1] * np.array([-1, 1, 1]); g = quilt(np.concatenate([L, R]), 41, 25); hold = lambda P: hangs(P, 1.47, 1.60)
    V, F = sheet(g); N = normals(V, F); sgn = 1 if (N * (V - np.array([0, 1.68, -.03]))).sum() > 0 else -1; F = F if sgn > 0 else F[:, ::-1]; N *= sgn; t.add((V, F), WHITE, hold); inner = V - N * .006; t.add((inner, F[:, ::-1]), PINK, hold); I = inner.reshape(g.shape) - (N * .0012).reshape(g.shape)
    for rim in (g[0], g[-1]): t.add(tube(rim - (0, 0, .001), .0062, 8), WHITE, hold)
    t.add(tube(g[:, -1], .0045, 7), WHITE, hold)
    for s in (slice(None), slice(None, None, -1)):
        J = I[s]
        for i in (3, 6, 9, 12): t.add(tube(J[i], .0014, 5), THREAD, hold)
        for j in range(3, 24, 2): t.add(tube([J[i, min(24, j)] + (0, .006 * abs(math.sin(i * math.pi / 3)), 0) for i in range(0, 13)], .0014, 5), THREAD, hold)
    if masked:
        m = Tailor((lambda o: (o[0] + normals(*o) * (.0075 + .004 * sm(.02, .0, np.abs(o[0][:, :1])) * (o[0][:, 2:3] > .06)), o[1]))(smooth_head(9))); m.layer(lambda P: Y(P) * 0 + 1, WHITE)
        def almond(k):
            def f(P): u, v = X(P) - .054, Y(P) - 1.676; c, s = math.cos(.50), math.sin(.50); a, b = u * c + v * s, v * c - u * s; a = a / (.044 * k); return np.where(Z(P) > 0, .026 * k * np.clip(1 - np.abs(a) ** 2.2, -1, 1) - np.abs(b + .008 * (a * a - .4)), -1)
            return f
        for k, c, o in ((1.36, PINK, .0008), (1.17, BLACK, .0010), (.93, WHITE, .0014)): m.layer(almond(k), c, o, fine=.005)
        t.take(m.slim(2600), 'head')
    else:
        T = lambda y: '#e9c469' if y > 1.60 else '#ea6fa6'; T2 = lambda y: '#d6ab50' if y > 1.60 else '#d85a94'; h = Hair(t, [T, T2]); 
        fringe(h, [(-.30, -.72, 1.735), (-.12, -.42, 1.748), (.02, -.14, 1.752), (.12, .20, 1.745), (.25, .52, 1.740), (.42, .80, 1.728)], .021)
        for s in (1, -1):
            for a, y, w in ((1.0, 1.560, .019), (1.22, 1.535, .020)): h.lock([h.at(s * a * .55, 1.835, .008), h.at(s * a, 1.775, .014), h.at(s * a, 1.700, .014), h.at(s * a, 1.640, .012), h.at(s * a * .96, y, .022)], w)
def smooth_head(n): o = obj(*HEAD); m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = n; r = read(o); gone(o); return r
@costume
def nightsilk(t): spider(t, True)
@costume
def nightsilk_off(t): spider(t, False)

# ================================================================== horns, black leather, and a doorway to somewhere worse
@costume
def ember(t):
    INK, SLATE, SEAM, HORN, STEEL = '#1f1c25', '#3c3846', '#4a4556', '#2c2833', '#c9ced9'; mid = lambda x: arm_mid(x)
    t.layer(both(any_(both(high(.725, 1.60), trunk), both(sleeve, lambda P: .335 - X(P))), lambda P: X(P) * 0 + 1), INK, .0035, ease=8)
    t.layer(both(frontal, lambda P: .030 - np.abs(P[:, 0]) - .75 * np.abs(Y(P) - 1.395)), '#d3a084', -.003, kind='skin', fine=.005)                       # a keyhole
    ring = [(s * x, y, .2) for s, x, y in ((1, 0, 1.436), (1, .031, 1.395), (1, 0, 1.354), (-1, .031, 1.395), (1, 0, 1.436))]; t.lay([t.front(*p[:2]) for p in ring], .0032, SLATE, .001, .8, 25)
    for y in np.arange(1.335, 1.05, -.036):                                                                                      # leather in strips, crossed over her
        for sd in (1, -1): t.lay([t.front(x, y - .42 * (.12 - abs(x)) * 1 + .035, 0, sd) for x in np.linspace(-.112, .112, 13)], .0036, SLATE if round(y / .036) % 2 else SEAM, .0004, .45, 25)
    for y in (1.50, 1.525, 1.55): t.lay([(math.sin(a) * .08, y + .010 * math.cos(a), math.cos(a) * .08 - .014) for a in np.linspace(0, TAU, 25)], .0034, SLATE, .0004, .5)
    for x in np.arange(.205, .335, .024): t.hoop('arm', x, .0036, SLATE, .010, n=17)
    t.layer(along(.452, .738), INK, .0035)
    for x in np.arange(.462, .700, .022): t.hoop('arm', x, .0036, SLATE, -.010, n=15)
    t.layer(lambda P: .640 + .012 * np.cos(round_leg(P)) - Y(P), INK, .005); t.layer(high(.610, .646), SLATE, .002, only=[INK]); t.layer(both(high(.445, .555), lambda P: Z(P) - .01), SLATE, .004, only=[INK])             # long boots
    for y in (.40, .33, .26, .19): t.hoop('leg', y, .0052, SLATE); t.add(t.seat(rot(torus(.012, .0028, 14, 6), z=.78), (.30, y, .02), (.13, y, 0), .003), STEEL, 'shin.L', both=True)
    sole(t, HORN, .026, .003)
    for s in (1, -1): t.lay([(s * .110, .86, .2), (s * .118, .76, .2), (s * .120, .655, .2)], .0085, SLATE, .001, .3, 14)       # straps that hold them up
    # a ragged skirt, open in front
    rag = lambda a: .05 * abs(((a * 3.1) % 1) - .5) * 2 + .025 * math.sin(a * 5); body_ = (t.V, t.F); r = hung(skirt(1.005, .50, .235, .95, 11, 54, .012, .07, 11, 1.12, rag), body_, frames=34, mass=.3); lined(t, r, INK, lambda P: swings(P, .66, 1.0, .92), SLATE)
    for i in (0, -1): hem(t, r[:, i], .0045, SLATE, lambda P: swings(P, .66, 1.0, .92))
    t.layer(both(high(.985, 1.028), trunk), HORN, .014); t.layer(both(high(1.000, 1.013), trunk), SEAM, .001, only=[HORN]); t.add(move(rot(torus(.024, .0055, 20, 8), 0), *t.front(0, 1.006, .006)), STEEL, 'hips'); t.add(move(box((.007, .050, .006), .002), *t.front(0, 1.006, .010)), STEEL, 'hips')
    for a in (.45, .75, 1.05, 1.35): 
        for s in (1, -1): t.add(t.seat(move(ball(.0062, n=6), 0, 0, .001), (s * math.sin(a) * .5, 1.006, math.cos(a) * .5), (0, 1.006, 0)), STEEL, 'hips')
    # the armour that grew on one shoulder
    A = 'upper_arm.L'
    for i, (x, y, r_, k) in enumerate(((.172, 1.402, .064, 1.04), (.216, 1.392, .058, 1.0), (.258, 1.376, .052, 1.0))): t.add(loft([[(x + math.cos(u) * r_ * .62 * k - .004, y - .030 + math.sin(v) * math.sin(u) * r_ * 1.12, math.cos(v) * math.sin(u) * r_ * 1.10) for v in np.linspace(-.25, math.pi + .25, 15)] for u in np.linspace(.15, math.pi - .15, 9)], caps=False), HORN if i % 2 else INK, A)
    for x, y, z, l, a, b, r_ in ((.165, 1.440, 0, .115, -.10, 0, .017), (.190, 1.432, .038, .085, -.35, .75, .014), (.195, 1.432, -.038, .095, -.35, -.75, .014), (.222, 1.428, .004, .120, -.55, .05, .017), (.250, 1.408, .034, .075, -.80, .65, .013), (.258, 1.408, -.034, .080, -.80, -.65, .013), (.282, 1.400, 0, .095, -1.05, 0, .015)): t.add(move(rot(tube([(0, -.012, 0), (0, l * .35, 0), (.006, l * .75, 0), (.016, l, 0)], [r_ * 1.15, r_ * .8, r_ * .38, .001], 8, n=9), x=b, z=a), x, y, z), SLATE, A)
    h = Hair(t, ['#e2bd68', '#d3aa52', '#eccb7d'], .013); long_ = lambda P: hangs(P, 1.42, 1.60)
    fringe(h, [(-.62, -.86, 1.722), (-.42, -.62, 1.730), (-.24, -.38, 1.736), (-.08, -.14, 1.740), (.08, .10, 1.738), (.24, .34, 1.734), (.42, .58, 1.728), (.62, .84, 1.720)], .0215)
    for i, a in enumerate(np.linspace(1.35, TAU - 1.35, 19)):
        e = 1.045 + .045 * math.sin(i * 2.3) + .05 * abs(math.cos(a / 2)); s, c = math.sin(a), math.cos(a); h.lock([h.at(a, 1.835, .006), h.at(a, 1.775, .014), h.at(a, 1.690, .018), (s * .108, 1.545, c * .110 - .032), (s * .118, 1.42, c * .095 - .058), (s * .118 + .008 * math.sin(i), 1.24, c * .080 - .066), (s * .098, e, c * .060 - .072)], .029, long_, .30, 18, prof=(.55, .95, 1, 1, 1, .92, .66, .05))
    for s in (1, -1):
        for a, x, z, e, w in ((1.12, .098, .098, 1.15, .023), (1.28, .122, .072, 1.10, .024)): h.lock([h.at(s * .55, 1.838, .006), h.at(s * a, 1.775, .015), h.at(s * a, 1.690, .017), h.at(s * a, 1.625, .018), (s * x, 1.480, z), (s * x * .98, 1.36, z + .022), (s * x * .90, 1.25, z + .030), (s * x * .82, e, z + .012)], w, lambda P: hangs(P, 1.42, 1.58), .36, 18, prof=(.5, .9, 1, 1, .95, .85, .6, .04))
    for s in (1, -1):                                                                                                            # four horns, ridged
        for pts, rr, n in (([(.034, 1.838, .012), (.078, 1.882, .006), (.130, 1.900, -.004), (.180, 1.890, -.012), (.225, 1.893, -.012), (.262, 1.922, -.004)], (.021, .030, .031, .025, .014, .002), 34), ([(.070, 1.795, -.012), (.112, 1.812, -.018), (.146, 1.795, -.020), (.160, 1.760, -.012), (.152, 1.722, .002)], (.017, .022, .019, .012, .002), 24)):
            p = curve([(s * a, b, c) for a, b, c in pts], n); q = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(rr)), rr) * (1 + .055 * np.cos(np.arange(n) * math.pi)); t.add(on_head(tube(p, q, 10, .82)), HORN, 'head')

# ================================================================== pink, white, and too many pouches
@costume
def playertwo(t):
    WHITE, PINK, DEEP, RED, DARK, BLUE, DUSK, GREY = '#f7f3f5', '#ea5a92', '#bd3d73', '#e4552f', '#a83a22', '#8cc4da', '#639fb9', '#3b3541'
    cut = lambda P: Y(P) - (.835 + .85 * np.clip(X(P) - .055, 0, .11))                                                               # high at the hip
    t.layer(any_(both(cut, trunk, lambda P: 1.545 - Y(P)), both(sleeve, lambda P: .715 - X(P))), WHITE, .0035, ease=8)
    middle = within([(.86, .074), (.93, .068), (1.00, .060), (1.06, .046), (1.12, .040), (1.20, .052), (1.28, .062), (1.36, .046), (1.42, .036), (1.47, .050)])
    t.layer(both(high(.965, 1.450), out_of(middle), any_(trunk, lambda P: .232 - X(P))), PINK, .0012, fine=.007, only=[WHITE])
    for s in (1, -1):
        for sd in (1, -1): t.lay([t.front(s * float(np.interp(y, [.93, 1.00, 1.06, 1.12, 1.20, 1.28, 1.36, 1.42, 1.46], [.068, .060, .046, .040, .052, .062, .046, .036, .046])), y, 0, sd) for y in np.linspace(.975, 1.445, 16)], .0016, DEEP, .0008, .6, 30)
        for y, tilt in ((1.350, -.25), (1.150, .25)): p, n = t.hit((s * .084, y, .5), (s * .084, y, 0), .0005); t.add(t.seat(move(box((.036, .024, .005), .002), 0, 0, .001), (s * .080, y, .5), (s * .080, y, 0), 0, s * tilt), DEEP, 'chest' if y > 1.25 else 'spine'); t.add(t.seat(move(box((.026, .014, .006), .002), 0, 0, .002), (s * .080, y, .5), (s * .080, y, 0), 0, s * tilt), '#f6b9cf', 'chest' if y > 1.25 else 'spine')
    t.lay([t.front(0, y) for y in np.linspace(1.500, .86, 24)], .0015, '#cdbfc8', .0006, .6, 40); t.lay([(math.sin(a) * .1, 1.468 - .012 * math.cos(a), math.cos(a) * .1 - .015) for a in np.linspace(0, TAU, 29)], .0016, '#cdbfc8', .0006, .6)
    t.layer(both(along(.440, .640), lambda P: X(P) - .44), PINK, .003, only=[WHITE]); mid = arm_mid
    for x in (.475, .535, .595): t.layer(along(x - .0125, x + .0125), RED, .005, only=[PINK]); [t.add(t.seat(move(box((.020, .024, .006), .002), 0, 0, .001), (s * x, 1.6, .02), (s * x, mid(x), 0), .0), '#f3e6dc', f'forearm.{"L" if s > 0 else "R"}') for s in (1, -1)]
    # belts
    t.layer(both(high(1.190, 1.214), trunk), RED, .006); buckle(t, 1.202, .014, .016, '#f3e6dc', .004, 'chest', .0028); t.layer(both(high(.978, 1.018), trunk), RED, .009)
    p = t.front(0, .998, .002); t.add(move(box((.060, .046, .012), .004), *p), PINK, 'hips'); hx = [(16 * math.sin(a) ** 3 * .00095, (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)) * .00095, 0) for a in np.linspace(0, TAU, 25)[:-1]]; t.add(move(loft([hx, [(a, b, .003) for a, b, _ in hx]]), p[0], p[1], p[2] + .0065), WHITE, 'hips')
    for s in (1, -1):
        for a, w in ((.62, .048), (1.12, .052), (1.65, .052)): pouch(t, s * a, .984, (w, .062, .028), RED, DARK, 'hips', .001)
    for y in (.700, .648): t.layer(high(y - .012, y + .012), RED, .0055)
    for s in (1, -1): b = 'thigh.L' if s > 0 else 'thigh.R'; a = .105; m = box((.030, .088, .048), .006); t.add(move(m, s * .196, .674, .002), RED, b); t.add(move(box((.034, .030, .052), .005), s * .197, .706, .002), DARK, b); t.add(move(rot(cyl(.009, .050, 10, .002), z=0), s * .199, .738, .002), GREY, b)
    # guards on her shins, and pink trainers
    t.layer(both(high(.165, .470), lambda P: .3 - X(P)), WHITE, lambda P: .011 + .004 * sm(.36, .47, Y(P)) + .003 * (Z(P) > 0)); 
    for y in (.405, .325, .245): t.layer(both(high(y - .026, y + .026), lambda P: .72 - np.abs(round_leg(P) - .05)), PINK, .005, fine=.007, only=[WHITE])
    for y in (.365, .285, .205): t.hoop('leg', y, .0045, '#d8ccd4', frm=.9, to=TAU - .8, n=16)
    sneakers(t, PINK, WHITE, WHITE, WHITE, .168)
    # a small blue rucksack with a fin, and two swords
    for s in (1, -1): t.lay([(s * .080, 1.430, -.13), (s * .078, 1.475, -.03), (s * .084, 1.440, .06), (s * .098, 1.36, .12), (s * .112, 1.28, .10), (s * .135, 1.20, .02), (s * .10, 1.17, -.12)], .0125, BLUE, .005, .35, 36, 8, 'chest'); t.add(t.seat(move(box((.030, .018, .006), .002), 0, 0, .002), (s * .098, 1.35, .5), (s * .098, 1.35, 0), .009), DUSK, 'chest')
    bag = melt(join(size(ball(.105, n=14), .92, 1.18, .50), move(box((.150, .190, .060), .02), 0, -.01, .012)), .008, 8, 900); t.add(move(bag, 0, 1.290, -.158), BLUE, 'chest'); t.add(move(size(ball(.062, n=12), 1.05, .72, .42), 0, 1.232, -.198), DUSK, 'chest'); t.add(tube([(0, 1.335, -.196), (0, 1.372, -.224), (0, 1.392, -.262)], [.034, .024, .002], 8, .22, (1, 0, 0), 9), DUSK, 'chest')
    for s in (1, -1):
        a, b = np.array([s * -.120, 1.09, -.125]), np.array([s * .150, 1.560, -.135]); d = b - a; t.add(tube([a, a + d * .5, b], [.0095, .0115, .0115], 8, .7), GREY, 'chest'); g = b + d * .015; t.add(tube([b, b + d * .02], .023, 12), RED, 'chest'); t.add(tube([b + d * .02, b + d * .30], .0100, 8, n=14), lambda x, y, z: PINK if int(y / .016) % 2 else WHITE, 'chest'); t.add(tube([b + d * .30, b + d * .32], .0125, 8), GREY, 'chest')
    T = lambda a: (lambda y: a[0] if y > 1.605 else a[1]); h = Hair(t, [T(('#f0cf66', '#ee78ad')), T(('#e0b94c', '#dd5f98')), T(('#f5da80', '#f390bd'))], .013)     # a bob, pink at the ends
    fringe(h, [(.32, -.80, 1.722), (.34, -.55, 1.728), (.36, -.28, 1.734), (.38, -.02, 1.740), (.42, .28, 1.740), (.46, .56, 1.732), (.50, .82, 1.720)], .023)
    for i, a in enumerate(np.r_[np.linspace(1.02, math.pi, 9), -np.linspace(1.02, math.pi - .28, 8)]): s = np.sign(a) or 1; e = 1.548 + .012 * math.sin(i * 2.1) + .018 * (abs(a) > 2); h.lock([h.at(a * .9, 1.838, .006), h.at(a, 1.775, .016), h.at(a, 1.700, .024), h.at(a, 1.640, .026), h.at(a, 1.610, .030), h.at(a, e + .02, .040)], .029, 'head', .36, 14, prof=(.55, .95, 1, 1, .95, .7, .05))
    # the mask, pushed up: she says you came to see her face
    c = Tailor((lambda o: (o[0] + normals(*o) * (.030 + .010 * sm(1.80, 1.86, o[0][:, 1:2]) + .008 * sm(.02, -.06, o[0][:, 2:3])), o[1]))(smooth_head(4))); brim = lambda P: Y(P) - (1.800 + .014 * np.cos(way(P[:, 0], Z(P)))); c.layer(brim, WHITE, .004); c.keep([WHITE])
    for k, col, o in ((1.24, DEEP, .003), (1.0, '#f69cc1', .004)): c.layer(lambda P, k=k: np.where(Z(P) > 0, k - np.hypot((X(P) - .052) / .031, (Y(P) - 1.848) / .024), -1) * .02, col, o, fine=.005)
    t.take(c.slim(1500), 'head'); t.add(tube([c.hit((math.sin(a) * .5, 1.804 + .014 * math.cos(a), math.cos(a) * .5), (0, 1.804 + .014 * math.cos(a), -.005), -.001)[0] for a in np.linspace(0, TAU, 33)], .0055, 6), '#e6dde2', 'head'); t.add(tube([(-.03, 1.885, -.02), (-.045, 1.915, -.035), (-.070, 1.930, -.055)], [.018, .011, .002], 8, n=8), WHITE, 'head')

# ================================================================== a science teacher, a very long way from home
def glasses(t, color, r=.0315, w=.0030, lens=None, square=1.):
    for s in (1, -1):
        m = torus(r, w, 26, 7, 1.10, .96 * square); t.add(on_head(move(rot(m, y=s * .30), s * .0420, 1.705, .1125)), color, 'head'); t.add(on_head(tube([(s * .0765, 1.712, .101), (s * .092, 1.714, .060), (s * .095, 1.712, .0), (s * .094, 1.700, -.022)], .0026, 6, n=9)), color, 'head')
        if lens: t.add(on_head(move(rot(size(rot(cyl(r, .003, 22), x=math.pi / 2), 1.10, .96 * square, 1), y=s * .30), s * .0420, 1.705, .1125)), lens, 'head')
    t.add(on_head(tube([(-.010, 1.711, .1185), (0, 1.714, .1200), (.010, 1.711, .1185)], .0026, 6)), color, 'head')
def trousers(t, color, loose, hem_=.075, top=1.0, fold=.004, flare=0):
    t.layer(both(high(hem_, top), lambda P: .32 - X(P)), color, lambda P: loose * (.35 + .65 * sm(.92, .70, Y(P))) + flare * sm(.45, hem_, Y(P)) + fold * folds(P) * sm(.98, .80, Y(P)))
@costume
def astronaut(t):
    SUIT, RUST, PALE, WOOL, KNIT, TEE, INK, HIDE, SKYE = '#e57f2c', '#b9601f', '#efe9da', '#7f9079', '#64735d', '#f3efe5', '#26323e', '#8a5a3a', '#2f6fb0'
    t.layer(any_(both(high(.95, 1.470), trunk), both(sleeve, lambda P: .30 - X(P))), TEE, .004, ease=16)
    trousers(t, SUIT, .024, .090, 1.0, .0055, .006); t.layer(both(high(.455, .560), lambda P: 1.0 - np.abs(round_leg(P))), PALE, .004, only=[SUIT]); t.layer(both(high(.12, .90), lambda P: .20 - np.abs(round_leg(P) - math.pi / 2)), PALE, .001, only=[SUIT]); t.layer(high(.092, .118), RUST, .003, only=[SUIT, PALE])
    for y in (.72, .64, .37, .29, .21): t.hoop('leg', y, .0036, RUST, n=20)
    # a cardigan, done up by one button
    gap = line([(.80, .072), (.95, .046), (1.10, .010), (1.13, .008), (1.20, .022), (1.32, .045), (1.42, .062), (1.48, .064)]); open_ = both(frontal, lambda P: gap(Y(P)) - X(P)); body_ = both(any_(both(high(1.02, 1.478), trunk), both(sleeve, lambda P: .650 - X(P))), out_of(open_)); wool = lambda P: .012 + .0035 * creases(P) * sm(.17, .26, X(P)) + .002 * np.sin(Y(P) * 60 + X(P) * 30) + .004 * sm(.55, .64, X(P))
    t.layer(body_, WOOL, wool, ease=22); r = skirt(1.035, .845, .196, .26, 6, 44, .0135, .025, 10, .98); lined(t, r, WOOL, lambda P: swings(P, .78, 1.0, .40), KNIT); H = lambda P: swings(P, .78, 1.0, .40)
    t.add(tube(r[-1] + (0, .006, 0), .011, 7, .45, lambda p: (p[0], 0, p[2])), KNIT, H); 
    for s in (1, -1):
        e = [t.front(s * float(gap(y) + .005), y, .004) for y in np.linspace(1.465, 1.045, 16)]; t.add(tube(np.vstack([e, r[1:, 0 if s > 0 else -1]]), .0095, 8, .45, lambda p: (0, .1, 1)), KNIT)
    t.layer(along(.612, .651), KNIT, .003, only=[WOOL]); t.layer(both(along(.375, .475), lambda P: np.cos(round_arm(P) - 2.6)), HIDE, .002, only=[WOOL])
    for y in (1.115, 1.20, 1.285, 1.37): p = t.front(-float(gap(y) + .005) if y > 1.15 else 0, y, .003); t.add(move(rot(cyl(.0075, .005, 12, .0015), x=math.pi / 2), *p), HIDE)
    for sd in (1,): t.add(t.seat(move(box((.056, .056, .005), .003), 0, 0, .002), (.092, 1.300, .5), (.092, 1.300, 0), .001), KNIT, 'chest'); [t.add(t.seat(move(box((.0055, .048, .005), .002), (i - 1) * .012, .018, .005), (.092, 1.300, .5), (.092, 1.300, 0), .001), c, 'chest') for i, c in enumerate(('#e2503e', SKYE, '#59b86a'))]
    for a in (0, 1.05, -1.05): t.lay([t.front(math.cos(u) * .031 * math.cos(a) - math.sin(u) * .010 * math.sin(a), 1.315 + math.cos(u) * .031 * math.sin(a) + math.sin(u) * .010 * math.cos(a)) for u in np.linspace(0, TAU, 21)], .0014, INK, .0008, .6)     # an atom, on her T-shirt
    t.add(move(ball(.006, n=7), *t.front(0, 1.315, .001)), SUIT, 'chest')
    for s in (1, -1): t.lay([(s * .058, 1.470, .05), (s * .054, 1.40, .10), (s * .030, 1.29, .14), (s * .004, 1.205, .13)], .0030, SKYE, .003, .5, 20)
    q = t.front(0, 1.170, .005); t.add(move(box((.042, .056, .004), .002), *q), '#f7f5ee', 'chest'); t.add(move(box((.042, .013, .005), .001), q[0], q[1] + .021, q[2]), SKYE, 'chest'); t.add(move(box((.016, .020, .005), .001), q[0] - .009, q[1] - .003, q[2]), '#c98f6c', 'chest')      # a school pass, still valid
    # the top half of the suit, tied round her by its arms
    t.add(tube([(math.sin(a) * .158, .985 + .012 * math.cos(2 * a), math.cos(a) * .122 - .004) for a in np.linspace(0, TAU, 41)], .024 * (1 + .10 * np.sin(np.arange(41) * 1.9)), 10, 1.15), SUIT, 'hips'); t.add(tube([(math.sin(a) * .166, .950, math.cos(a) * .126 - .010) for a in np.linspace(1.4, TAU - 1.4, 25)], .020 * (1 + .10 * np.sin(np.arange(25) * 2.3)), 9, 1.4), SUIT, 'hips')
    t.add(move(size(ball(.027, n=10), 1.15, .95, .85), 0, .982, .134), SUIT, 'hips')
    for s in (1, -1): t.add(tube([(s * .010, .978, .142), (s * .042, .925, .158), (s * .058, .85, .150), (s * .064, .765, .142)], .0235 * (1 + .09 * np.sin(np.arange(16) * 1.7)), 10, .72, (0, 0, 1), 16), lambda x, y, z: PALE if y < .792 else SUIT, lambda P: swings(P, .70, .95, .5))
    t.layer(both(lambda P: .105 - Y(P)), PALE, .004); t.layer(lambda P: .046 - Y(P), '#8c96a0', .002, only=[PALE]); sole(t, '#39424c', .026, .005); glasses(t, INK)
    p = [(.086, 1.775, .060), (.104, 1.762, .010), (.110, 1.742, -.050)]; t.add(on_head(tube(p, .0042, 6)), '#e8c23c', 'head')

# ================================================================== purple, and never misses
@costume
def foxbow(t):
    VIOLET, LILAC, INK, PLUM, STEEL, NIGHT = '#7d42bd', '#bb93ea', '#201c27', '#43295f', '#bdc0ce', '#332d3e'
    t.layer(both(high(.0, 1.548), any_(both(trunk), lambda P: .95 - Y(P), both(sleeve, lambda P: .172 + .10 * (Y(P) - 1.38) - X(P)))), INK, .003, ease=8)
    vee = lambda d: (lambda P: Y(P) - (1.165 + X(P) * 1.10 + d)); top = lambda P: 1.462 + .0 * X(P) - Y(P)
    t.layer(both(vee(.026), top, any_(trunk, lambda P: .19 - X(P))), VIOLET, .0012, fine=.007, only=[INK])
    for d, w, c in ((.008, .0075, LILAC), (-.022, .0055, VIOLET), (-.048, .0035, VIOLET)): t.layer(both(vee(d - w), out_of(vee(d + w)), trunk), c, .0012, fine=.006, only=[INK])
    t.layer(both(sleeve, lambda P: X(P) - .160 - .10 * (Y(P) - 1.38)), LILAC, .0015, only=[INK, VIOLET]); t.layer(high(1.530, 1.549), VIOLET, .001, only=[INK])
    t.layer(both(high(.17, 1.12), lambda P: .30 - np.abs(round_leg(P) - math.pi / 2) - .55 * sm(.95, 1.10, Y(P))), VIOLET, .0012, fine=.007, only=[INK]); t.layer(both(high(.455, .560), lambda P: .85 - np.abs(round_leg(P))), PLUM, .006, only=[INK])
    t.lay([t.front(0, y) for y in np.linspace(1.17, .86, 14)], .0013, NIGHT, .0006, .6, 24)
    # her bow arm in a guard, a glove on the other
    t.layer(both(left, along(.430, .752)), INK, .0025); t.layer(both(left, along(.470, .645), lambda P: np.cos(round_arm(P)) - .05), VIOLET, .006, only=[INK]); mid = arm_mid
    for x in (.495, .555, .615): t.hoop('arm', x, .0052, PLUM, both=False, n=17)
    t.layer(both(right, along(.610, .752)), INK, .0025); t.layer(both(right, along(.606, .624)), LILAC, .002)
    # boots
    t.layer(lambda P: .345 + .020 * np.cos(round_leg(P)) - Y(P), PLUM, lambda P: .005 + .004 * sm(.28, .35, Y(P))); t.layer(lambda P: Y(P) - (.322 + .020 * np.cos(round_leg(P))), VIOLET, .0015, only=[PLUM])
    for y in (.285, .215, .150): t.hoop('leg', y, .0068, INK, thick=.35, n=17); t.add(t.seat(move(box((.018, .018, .005), .002), 0, 0, .001), (.40, y, .03), (.135, y, 0), .002), STEEL, 'shin.L', both=True)
    sole(t, INK, .025, .003)
    t.layer(both(high(.982, 1.020), trunk), PLUM, .009); t.add(move(box((.044, .032, .010), .003), *t.front(0, 1.001, .002)), STEEL, 'hips'); t.add(move(box((.030, .019, .010), .002), *t.front(0, 1.001, .004)), PLUM, 'hips')
    for s in (1, -1): pouch(t, s * .85, .985, (.046, .056, .026), PLUM, VIOLET, 'hips', .001)
    for y in (.735, .695): t.layer(both(right, high(y - .009, y + .009)), PLUM, .005)
    t.add(move(box((.024, .095, .050), .006), -.194, .712, 0), PLUM, 'thigh.R'); t.add(move(box((.028, .024, .054), .004), -.194, .742, 0), VIOLET, 'thigh.R')
    for sd in (1, -1): t.lay([t.front(x, 1.265 - x * 1.35, 0, sd) for x in np.linspace(-.095, .110, 11)], .0125, PLUM, .002, .22, 26, 8)          # the strap of the quiver
    M = lambda m: move(rot(m, z=.42), -.028, 1.300, -.190)
    t.add(M(cyl(.040, .400, 18, .004, .048)), PLUM, 'chest'); [t.add(M(move(cyl(.0505 if y > 0 else .043, .018, 18, .003), 0, y, 0)), c, 'chest') for y, c in ((-.165, LILAC), (.115, VIOLET), (.190, LILAC))]
    for i, (x, z) in enumerate(((-.020, .014), (.020, .012), (0, -.022), (.026, -.018), (-.004, .028), (-.028, -.012))): c = LILAC if i % 2 else VIOLET; t.add(M(move(cyl(.0028, .150, 6), x, .255, z)), STEEL, 'chest'); [t.add(M(move(rot(tube([(0, 0, 0), (0, .020, 0), (0, .052, 0), (0, .060, 0)], [.004, .013, .012, .004], 6, .12, (0, 0, 1)), y=k * TAU / 6), x, .275, z)), c, 'chest') for k in range(3)]
    N = lambda P: rot((np.array(P, float), np.zeros((0, 3), int)), z=-.55)[0] + (.030, 1.245, -.150); k = np.linspace(-1, 1, 41); b = np.stack([.085 - .20 * k ** 2 + .115 * k ** 6, k * .47, 0 * k], 1); t.add(tube(N(b), .0050 + .0065 * np.sqrt(np.clip(1 - k * k, 0, 1)), 8, .7), VIOLET, 'chest'); t.add(tube(N(b[17:24]), .0135, 8), INK, 'chest'); t.add(tube(N(b[[1, -2]]), .0014, 5), STEEL, 'chest')
    h = Hair(t, ['#26212e', '#302a3a', '#1f1b26'], .014); long_ = lambda P: hangs(P, 1.43, 1.60)
    fringe(h, [(.42, -.92, 1.705), (.44, -.66, 1.728), (.46, -.36, 1.752), (.48, .10, 1.768), (.50, .62, 1.752), (.52, .88, 1.715)], .024)
    for i, a in enumerate(np.linspace(1.25, TAU - 1.25, 18)): s, c = math.sin(a), math.cos(a); e = 1.265 + .035 * math.sin(i * 2.7); h.lock([h.at(a, 1.835, .006), h.at(a, 1.775, .017), h.at(a, 1.690, .023), (s * .122, 1.565, c * .118 - .030), (s * (.128 + .008 * math.sin(i * 3)), 1.46, c * .105 - .052), (s * .122, 1.36, c * .088 - .064), (s * .105, e, c * .070 - .066)], .030, long_, .34, 17, prof=(.55, .95, 1, 1.02, 1, .88, .6, .05))
    for s in (1, -1): h.lock([h.at(s * .55, 1.838, .006), h.at(s * 1.10, 1.775, .018), h.at(s * 1.18, 1.690, .022), h.at(s * 1.18, 1.625, .022), (s * .108, 1.500, .076), (s * .112, 1.42, .104), (s * .100, 1.325, .118)], .026, long_, .40, 17, prof=(.5, .9, 1, 1, .95, .85, .6, .04))
    glasses(t, NIGHT, .0320, .0036, '#8d55d6', .78)

# ================================================================== blue wraps, white fur, and the water does as she says
@costume
def tidecaller(t):
    BLUE, NAVY, PALE, FUR, HIDE, GOLD, DEEP, MIST = '#4f7ddd', '#26398a', '#94b6f2', '#f6f3f4', '#9b5d36', '#dba355', '#1b2a66', '#7ba0ea'
    trousers(t, NAVY, .015, .22, 1.0, .0035); t.layer(both(lambda P: .335 - Y(P)), DEEP, lambda P: .006 + .012 * sm(.24, .32, Y(P))); t.layer(high(.300, .338), FUR, lambda P: .010 + .003 * np.sin(round_leg(P) * 14 + Y(P) * 190), only=[DEEP]); t.layer(high(.030, .056), HIDE, .001, only=[DEEP]); sole(t, HIDE, .026, .003)
    for y, k in ((.262, .012), (.215, -.012), (.168, .012)): t.hoop('leg', y, .0055, PALE, k, n=17)
    # the tunic, wrapped left over right
    L = line([(-.12, 1.52), (-.080, 1.470), (-.050, 1.420), (-.012, 1.352), (.0, 1.352), (.030, 1.398), (.075, 1.472), (.12, 1.52)]); neck_ = lambda P: np.where(Z(P) > -.02, L(P[:, 0]), 1.492) - Y(P)
    t.layer(both(neck_, any_(both(high(.96, 1.50), trunk), both(sleeve, lambda P: .285 - X(P)))), BLUE, lambda P: .0065 + .024 * sm(.18, .285, X(P)) * (1 - .25 * np.cos(round_arm(P))) + .002 * creases(P) * sm(.15, .22, X(P)), ease=14)
    ring = lambda x, r_: [(x, arm_mid(x) + math.cos(a) * r_ - .003, math.sin(a) * r_) for a in np.linspace(0, TAU, 29)]; hem(t, ring(.286, .073), .0075, FUR, holds, .8, .0); t.add(flip(tube(ring(.286, .073), .0075, 6, .8)), FUR)
    trim = lambda pts, off: t.lay([t.front(*p) for p in pts], .0135, FUR, off, .32, 34, 8)
    trim([(-.078, 1.462), (-.050, 1.418), (-.022, 1.370), (.006, 1.325)], .001); trim([(.074, 1.466), (.044, 1.418), (.008, 1.362), (-.030, 1.305), (-.064, 1.240), (-.088, 1.170), (-.098, 1.100)], .003); t.lay([(.076, 1.470, .05), (.070, 1.492, -.02), (.045, 1.498, -.09), (0, 1.500, -.12), (-.045, 1.498, -.09), (-.070, 1.492, -.02), (-.080, 1.468, .05)], .0125, FUR, .002, .4, 26, 8)
    t.layer(along(.452, .672), NAVY, .004); [t.layer(along(a, b), PALE, .003, only=[NAVY]) for a, b in ((.450, .472), (.650, .674))]
    for x in (.51, .56, .61): t.hoop('arm', x, .0024, DEEP, .012, n=15)
    # two skirts that have hung: the lower one light, the upper slit and edged with fur
    solid = (t.V, t.F); H = lambda P: swings(P, .66, 1.0, .88); r1 = hung(skirt(1.03, .47, .232, .34, 11, 52, .012, .075, 13, 1.0), solid, frames=34, mass=.25); lined(t, r1, MIST, H, PALE); t.add(tube(r1[-1], .0042, 6), PALE, H)
    dip = lambda a: .035 * math.cos(a) ** 2 - .020; r2 = over(skirt(1.045, .625, .238, .42, 10, 52, .022, .040, 9, 1.0, dip), join(sheet(r1), solid), .011); lined(t, r2, NAVY, H, DEEP)
    fur = np.vstack([r2[1:, 0], r2[-1], r2[1:, -1][::-1]]); fur = curve(fur[::2], 150); t.add(tube(fur, .0105 * (1 + .17 * np.sin(np.arange(150) * 2.1) + .10 * np.sin(np.arange(150) * 3.7)), 7), FUR, H)
    # a wide belt of leather
    t.layer(both(high(1.025, 1.128), trunk), HIDE, .012); [t.layer(both(high(a, b), trunk), GOLD, .002, only=[HIDE]) for a, b in ((1.027, 1.039), (1.114, 1.126))]; n = 22
    sash = [[t.front(x, y, .004) for x in np.linspace(-w, w, 9)] for y, w in ((1.112, .034), (1.095, .044), (1.075, .047), (1.055, .044), (1.040, .034))]; t.add(sheet(sash[::-1]), NAVY, 'spine'); [t.lay([t.front(x, y0 + k * x) for x in np.linspace(-.046, .046, 7)], .0040, GOLD, .006, .8, 15) for y0, k in ((1.077, -.36), (1.074, .30))]; t.add(move(rot(cyl(.011, .010, 16, .003), x=math.pi / 2), *t.front(0, 1.0755, .009)), GOLD, 'spine')
    h = Hair(t, ['#54301e', '#492818', '#603a26'], .015, [(0, 1.790), (.35, 1.786), (.75, 1.768), (1.05, 1.735), (1.30, 1.690), (1.55, 1.672), (1.8, 1.662), (2.3, 1.640), (3.15, 1.620)])
    for s in (1, -1):                                                                                                            # parted, and swept back from her face
        for a0, a1, y1, a2, y2, w in ((.03, .42, 1.778, 1.05, 1.715, .023), (.04, .85, 1.795, 1.45, 1.705, .025), (.05, 1.2, 1.818, 2.0, 1.720, .026), (.05, 1.7, 1.826, 2.5, 1.730, .027)): h.lock([h.at(s * a0, 1.832, .008), h.at(s * lerp(a0, a1, .5), 1.826, .016), h.at(s * a1, y1, .018), h.at(s * lerp(a1, a2, .6), lerp(y1, y2, .6), .018), h.at(s * a2, y2, .018), h.at(s * min(3.0, a2 + .6), y2 - .045, .016), h.at(s * 3.0, 1.650, .020)], w, n=16, prof=(.35, .8, 1, 1, 1, .9, .6))
        # a loop in front of each ear, with a bead on it
        p = [h.at(s * .34, 1.815, .020), h.at(s * .72, 1.775, .026), h.at(s * 1.02, 1.715, .024), h.at(s * 1.18, 1.655, .020), h.at(s * 1.42, 1.640, .026), h.at(s * 1.75, 1.690, .030)]; h.lock(p, .0085, flat=.8, prof=(.7, 1, 1, 1, .8, .5), n=20); c = curve(p, 20); d = c[6] - c[4]; t.add(tube([c[4], c[4] + d * .55, c[4] + d * 1.1], .0125, 10), BLUE, 'head')
    top = h.at(math.pi, 1.846, .0); t.add(move(size(ball(.034, n=11), 1.0, .80, .95), 0, 1.868, -.045), '#54301e', 'head', 'hair'); t.add(move(rot(torus(.024, .0065, 18, 7), x=math.pi / 2), 0, 1.850, -.045), BLUE, 'head')
    # one long plait, over her shoulder
    way_ = curve([(.030, 1.600, -.118), (.082, 1.565, -.092), (.122, 1.520, -.030), (.126, 1.475, .042), (.110, 1.415, .092), (.098, 1.350, .118), (.094, 1.280, .126), (.094, 1.215, .118), (.096, 1.150, .108)], 60); plait = lambda P: hangs(P, 1.44, 1.60)
    for k in range(3): u = np.arange(60) * .52 + k * TAU / 3; w = .0165 * (1 - np.arange(60) / 150); t.add(tube(way_ + np.stack([np.sin(u) * w, 0 * u, np.sin(2 * u) * w * .55], 1), .0165 * (1 - np.arange(60) / 170), 8, .85), h.tones[k], plait, 'hair')
    e = way_[-1]; t.add(move(cyl(.0145, .020, 12, .003), *(e + (0, -.006, 0))), PALE, 'chest')
    for i in range(5): a = i * TAU / 5; t.add(tube([e + (0, -.010, 0), e + (math.sin(a) * .012, -.040, math.cos(a) * .012), e + (math.sin(a) * .006, -.082, math.cos(a) * .006)], [.007, .0105, .001], 6, n=8), h.tones[i % 3], 'chest', 'hair')

# ================================================================== business, and her excellency
def tailored(t, wool, lapel, shirt, tie, buttons, pin=None):
    t.layer(any_(both(high(.95, 1.500), trunk), both(sleeve, lambda P: .690 - X(P))), shirt, .003, ease=16)
    trousers(t, wool, .013, .070, 1.0, .0018, .004); t.lay([(float(leg_mid(y)[0]), y, .2) for y in np.linspace(.86, .09, 14)], .0016, lapel, .0002, .8, 40, 5, both=True)
    gap = line([(.80, .060), (.95, .030), (1.08, .004), (1.10, .004), (1.20, .016), (1.32, .036), (1.42, .052), (1.50, .060)]); open_ = both(frontal, lambda P: gap(Y(P)) - X(P))
    t.layer(both(any_(both(high(1.03, 1.478), trunk), both(sleeve, lambda P: .662 - X(P))), out_of(open_)), wool, lambda P: .010 + .006 * np.exp(-((X(P) - .165) / .035) ** 2) * sm(1.38, 1.42, Y(P)) + .0018 * creases(P) * sm(.20, .30, X(P)) + .004 * sm(.45, .66, X(P)), ease=24)
    r = skirt(1.045, .845, .190, .10, 6, 48, .0125, .0, 9, .98); r[:, :, 2] += np.where(r[:, :, 2] > 0, .004, 0); H = lambda P: swings(P, .78, 1.0, .40); lined(t, r, wool, H, lapel)
    if pin:
        for sd in (1, -1):
            for x in np.arange(.022, .125, .0165):
                for s in (1, -1): ys = [y for y in np.linspace(1.44, 1.05, 14) if sd < 0 or x > gap(y) + .004]; len(ys) > 3 and t.lay([t.front(s * x, y, 0, sd) for y in ys], .0009, pin, .0004, .6, 20, 4)
        for i in range(2, r.shape[1] - 2, 2): t.add(tube(r[:, i] + (r[:, i] * (1, 0, 1)) / np.linalg.norm(r[:, i] * (1, 0, 1), axis=1, keepdims=True) * .0006, .0009, 4), pin, H)
    for s in (1, -1):
        e = [(s * a, y) for a, y in ((.060, 1.478), (.054, 1.42), (.040, 1.33), (.024, 1.24), (.005, 1.120))]; o = [(s * a, y) for a, y in ((.086, 1.462), (.098, 1.395), (.094, 1.375), (.060, 1.24), (.010, 1.112))]; A = curve([t.front(*p, .003) for p in e], 18); B = curve([t.front(*p, .0035) for p in o], 18); m = [[lerp(a, b, k) + np.array([0, 0, .0045 * math.sin(k * math.pi)]) for k in np.linspace(0, 1, 6)] for a, b in zip(A, B)]; lined(t, np.array(m), lapel, holds, thick=.004)
        t.lay([(s * .060, 1.476, .05), (s * .078, 1.490, .0), (s * .066, 1.502, -.06), (s * .03, 1.506, -.10), (0, 1.507, -.115)], .013, lapel, .002, .45, 18, 8)
        t.add(t.seat(move(box((.058, .010, .004), .002), 0, 0, .002), (s * .094, 1.010, .5), (s * .094, 1.010, 0), .013), lapel, 'hips')
    up = np.array([[(math.sin(a) * w, y - d * max(0, math.cos(a)) ** 6, math.cos(a) * z - .014) for a in np.linspace(.10, TAU - .10, 37)] for y, w, z, d in ((1.490, .064, .066, .026), (1.522, .0555, .0575, .012), (1.530, .0525, .0545, .010))]); lined(t, up[::-1], shirt, 'neck', thick=.003)      # its collar
    y = np.linspace(1.478, 1.115, 16); w = np.interp(y, [1.115, 1.15, 1.30, 1.462, 1.478], [.012, .020, .0165, .009, .012]); c = np.array([t.front(0, b, .004) for b in y]); lined(t, np.array([[p + (k * q, 0, -.0025 * abs(k)) for k in (-1, -.5, 0, .5, 1)] for p, q in zip(c, w)]), tie, holds, thick=.003); t.add(move(size(ball(.0125, n=8), 1.1, .95, .75), *t.front(0, 1.484, .006)), tie, 'chest')
    for b in (1.095, 1.045): t.add(move(rot(cyl(.0075, .005, 12, .0015), x=math.pi / 2), *(t.front(.006, b, .002) if b > 1.05 else t.front(.012, b, .016))), buttons)
    for x in (.632, .648): t.add(t.seat(move(rot(cyl(.0045, .003, 10, .001), x=math.pi / 2), 0, 0, .001), (x, 1.30, -.3), (x, 1.322, 0)), buttons, 'forearm.L', both=True)
    t.layer(lambda P: .090 - Y(P), '#1c1a1e', .003); sole(t, '#0f0e11', .018, .002)
@costume
def suit(t):
    tailored(t, '#414754', '#2c313b', '#f4f2ec', '#96303f', '#17171c', '#79829a'); t.add(t.seat(move(box((.032, .016, .006), .003), 0, 0, .002), (-.086, 1.345, .5), (-.086, 1.345, 0), .002), '#f4f2ec', 'chest'); glasses(t, '#1d1d22')
    c = move(rot(box((.275, .190, .070), .012), y=math.pi / 2), -.250, .895, -.02); t.add(c, '#70442a', 'hips'); t.add(move(rot(box((.280, .070, .076), .010), y=math.pi / 2), -.250, .952, -.02), '#4f2f1d', 'hips'); [t.add(move(box((.012, .034, .022), .003), -.291, .925, z), '#d9b45a', 'hips') for z in (-.09, .05)]; t.add(tube([(-.250, .985, -.07), (-.250, 1.022, -.055), (-.250, 1.022, .015), (-.250, .985, .03)], .0065, 7, n=14), '#4f2f1d', 'hips')
    for sd in (1, -1): p = [(-.240, 1.000, .035 * sd), (-.175, 1.055, .085 * sd)] + [t.front(x, 1.480 + (x - .095) * 1.72, .011, sd) for x in np.linspace(-.115, .075, 9)] + [t.hit((.094, 1.8, 0), (.094, 1.4, 0), .006)[0]]; t.add(tube(even(curve(p, 26), 2), .0088, 6, .32, lambda q, sd=sd: (0, .15, sd)), '#4f2f1d', lambda P: {'chest': sm(1.0, 1.2, Y(P)), 'hips': 1 - sm(1.0, 1.2, Y(P))})       # the case hangs from a strap: she needs both hands
@costume
def president(t):
    NAVY, GOLD, SNOW, ICE = '#22346a', '#e4b440', '#f6f4ef', '#74bce0'; tailored(t, NAVY, '#182650', SNOW, '#c63039', GOLD)
    for sd in (1, -1):                                                                                                         # the sash of the mountain
        mid = [np.array([lerp(-.112, .122, k), lerp(1.452, 1.045, k)]) for k in np.linspace(0, 1, 24)]
        for a, b, c in ((-.032, -.011, ICE), (-.011, .011, SNOW), (.011, .032, ICE)): rows = np.array([[t.front(p[0] + q * .867, p[1] + q * .498, .009, sd) for q in np.linspace(a, b, 5)] for p in mid]); lined(t, rows, c, holds, thick=.003)
    q = t.front(.108, 1.075, .014); t.add(move(rot(cyl(.034, .010, 24, .003), x=math.pi / 2), *q), GOLD, 'spine'); t.add(move(size(ball(.017, n=9), 1.1, .9, .5), q[0], q[1], q[2] + .005), '#f08ab0', 'spine'); t.add(move(size(ball(.008, n=7), 1.1, .8, .6), q[0], q[1] - .002, q[2] + .013), '#d9668f', 'spine')      # a medal, with a pig on it
    for s in (1, -1):
        b = 'shoulder.L' if s > 0 else 'shoulder.R'; t.add(move(rot(box((.088, .010, .066), .005), z=-s * .30), s * .152, 1.452, -.006), GOLD, b); [t.add(tube([(s * .194, 1.440, z), (s * .205, 1.428, z), (s * .207, 1.402, z)], .0042, 6, n=6), GOLD, b) for z in np.linspace(-.036, .026, 8)]
    t.layer(lambda P: X(P) - .690, SNOW, .002); glasses(t, '#c79a35', .0325, .0032, '#1b1b21')

# ================================================================== the beach, in the snow
@costume
def bikini(t):
    RED, DEEP, SEA = '#cf2436', '#a01a2a', '#33b4b8'
    inner, outer = line([(1.195, -.02), (1.240, .002), (1.30, .018), (1.425, .056)]), line([(1.195, .150), (1.27, .128), (1.34, .098), (1.425, .072)]); cup = both(frontal, high(1.200, 1.425), lambda P: outer(Y(P)) - X(P), lambda P: X(P) - inner(Y(P)))
    t.layer(both(any_(cup, high(1.198, 1.224)), trunk), RED, .0042, fine=.007, ease=12)                                      # tied round her neck, and made to be surfed in
    for s in (1, -1): t.lay([t.front(s * .064, 1.418), (s * .062, 1.455, .06), (s * .058, 1.490, .02), (s * .046, 1.505, -.05), (s * .012, 1.505, -.085)], .0048, RED, .002, .5, 20); t.lay([(s * .010, 1.505, -.085), (s * .026, 1.470, -.10), (s * .034, 1.415, -.12)], .0036, DEEP, .004, .5, 12)
    t.add(move(size(ball(.0095, n=7), 1.3, .9, .8), *t.hit((0, 1.505, -.5), (0, 1.505, 0), .004)[0]), DEEP, 'neck')
    t.layer(both(lambda P: .968 - Y(P), lambda P: Y(P) - np.where(frontal(P) > 0, .820 + .78 * np.clip(X(P) - .046, 0, .12), .800 + .62 * np.clip(X(P) - .062, 0, .12)), lambda P: .3 - X(P)), RED, .0042, fine=.007, ease=6); t.layer(high(.954, .969), DEEP, .001, only=[RED])
    sole(t, RED, .018, .003)                                                                                                 # sandals
    for s in (1, -1): t.lay([(.143 + s * .040, .030, .035), (.143 + s * .030, .075, .070), (.143, .070, .118)], .0062, DEEP, .002, .45, 14, both=True)
    t.layer(both(left, high(.205, .240)), SEA, .007); t.add(tube([(.150, .222, -.055), (.175, .165, -.115), (.195, .110, -.110), (.185, .130, -.050)], .0050, 6, n=20), SEA, 'shin.L')      # the leash for the board
    h = Hair(t, ['#2b2024', '#35282b', '#231a1e'], .015); long_ = lambda P: hangs(P, 1.43, 1.60)                              # loose, and dried by the wind
    fringe(h, [(.16, -.92, 1.700), (.14, -.66, 1.728), (.12, -.38, 1.750), (.10, .34, 1.752), (.14, .62, 1.730), (.18, .90, 1.702)], .024)
    wave = lambda i, k: .013 * math.sin(i * 1.7 + k * 2.6)
    for i, a in enumerate(np.linspace(1.25, TAU - 1.25, 18)): s, c = math.sin(a), math.cos(a); e = 1.225 + .045 * math.sin(i * 2.7); h.lock([h.at(a, 1.835, .008), h.at(a, 1.775, .021), h.at(a, 1.690, .029), (s * .130 + wave(i, 1), 1.575, c * .124 - .030), (s * .138 + wave(i, 2), 1.480, c * .112 - .052), (s * .134 + wave(i, 3), 1.390, c * .094 - .064), (s * .126 + wave(i, 4), 1.310, c * .082 - .068), (s * .118 + wave(i, 5), e, c * .076 - .078)], .031, long_, .38, 19, prof=(.55, .95, 1, 1.02, 1, .9, .62, .05))
    for s in (1, -1): h.lock([h.at(s * .55, 1.838, .008), h.at(s * 1.10, 1.775, .021), h.at(s * 1.18, 1.690, .026), h.at(s * 1.18, 1.625, .026), (s * .122, 1.510, .062), (s * .110, 1.430, .092), (s * .122, 1.350, .098), (s * .108, 1.285, .108)], .025, long_, .42, 19, prof=(.5, .9, 1, 1, .95, .85, .6, .04))

BONES = ['hips', 'spine', 'chest', 'neck', 'head'] + [f'{b}.{s}' for s in 'LR' for b in ('shoulder', 'upper_arm', 'forearm', 'hand', 'fingers', 'tips', 'thumb', 'thigh', 'shin', 'foot')]
def pack(t):
    t.slim(); V, N, C, B, S, F = t.done(BONES); kind = np.array([['cloth', 'skin', 'hair'].index(k) for _, k in t.colors])[C[F[:, 0]]]; order = np.argsort(kind, kind='stable'); F = F[order]
    first = np.unique(F.ravel(), return_index=True); rank = first[0][np.argsort(first[1])]; new = np.empty(len(V), int); new[rank] = np.arange(len(rank)); F = new[F]; V, N, C, B, S = (a[rank] for a in (V, N, C, B, S)); assert len(V) < 65536      # in the order they are used: it packs smaller
    step = lambda a: np.diff(a, axis=0, prepend=a[:1] * 0); raw = b''.join(np.ascontiguousarray(a).astype(d).T.tobytes() for a, d in ((step(np.round(V * 15000).astype(int)), '<i2'), (step(F.reshape(-1, 1)), '<i2'), (np.round(N * 127), 'i1'), (C.reshape(-1, 1), 'u1'), (B, 'u1'), (np.round(S * 255), 'u1')))
    return {'count': len(V), 'colors': [c for c, _ in t.colors], 'groups': [int((kind == i).sum() * 3) for i in range(3)], 'data': base64.b64encode(zlib.compress(raw, 9)).decode()}
if __name__ == '__main__':
    path = os.path.join(MODELS, 'costumes.json'); want = sys.argv[1:] or list(SETS); old = json.load(open(path))['sets'] if os.path.exists(path) and sys.argv[1:] else {}
    for n in want:
        a = time.time(); t = Tailor(SKIN); SETS[n](t); old[n] = pack(t); print(n, old[n]['count'], 'points', sum(old[n]['groups']) // 3, 'triangles', round(time.time() - a, 1), 's', flush=True)
    json.dump({'head': {'grow': GROW, 'sink': SINK, 'chin': CHIN}, 'bones': BONES, 'sets': old}, open(path, 'w'), separators=(',', ':'))
