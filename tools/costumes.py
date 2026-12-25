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
def high(a, b): return lambda P: np.minimum(Y(P) - a, b - Y(P))
def along(a, b): return lambda P: np.minimum(X(P) - a, b - X(P))                      # up her arms
trunk = lambda P: .155 + .3 * np.clip(1.30 - Y(P), 0, .4) - X(P)
sleeve = lambda P: np.minimum(X(P) - np.interp(Y(P), [1.27, 1.37, 1.48], [.150, .148, .138]), Y(P) - 1.20)
frontal = lambda P: Z(P) + .012
left, right = (lambda P: P[:, 0]), (lambda P: -P[:, 0])
def line(pts): p = np.array(pts, float); return lambda v: np.interp(v, p[:, 0], p[:, 1])
def under(pts): f = line(pts); return lambda P: f(X(P)) - Y(P)
def round_leg(P): c = np.interp(Y(P), [.12, .5, .92], [.140, .114, .090]); return np.arctan2(X(P) - c, Z(P))    # 0 in front, + outside
def round_arm(P): return np.arctan2(Z(P), Y(P) - np.interp(X(P), *ARM_LINE))
legs_ = lambda a, b: both(high(a, b), lambda P: .3 - X(P))
folds = lambda P, k=1: k * (.35 * np.sin(Y(P) * 95 + 3 * np.sin(round_leg(P) * 2)) + .4 * np.sin(round_leg(P) * 5 + Y(P) * 22) + .25 * np.sin(Y(P) * 47 - round_leg(P) * 3))
creases = lambda P: .5 * np.sin(X(P) * 85 + 2.5 * np.sin(round_arm(P) * 2)) + .5 * np.sin(round_arm(P) * 4 + X(P) * 30)

# ------------------------------------------------------------------ cloth that isn't cut close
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
def trousers(t, color, loose, hem_=.075, top=1.0, fold=.004, flare=0):
    t.layer(both(high(hem_, top), lambda P: .32 - X(P)), color, lambda P: loose * (.35 + .65 * sm(.92, .70, Y(P))) + flare * sm(.45, hem_, Y(P)) + fold * folds(P) * sm(.98, .80, Y(P)))
@costume
def tidecaller(t):
    BLUE, NAVY, PALE, FUR, HIDE, GOLD, DEEP, MIST = '#4f7ddd', '#26398a', '#94b6f2', '#f6f3f4', '#9b5d36', '#dba355', '#1b2a66', '#7ba0ea'
    trousers(t, NAVY, .015, .22, 1.0, .0035); t.layer(both(lambda P: .335 - Y(P)), DEEP, lambda P: .006 + .012 * sm(.24, .32, Y(P))); t.layer(high(.300, .338), FUR, lambda P: .010 + .003 * np.sin(round_leg(P) * 14 + Y(P) * 190), only=[DEEP]); t.layer(high(.030, .056), HIDE, .001, only=[DEEP]); sole(t, HIDE, .026, .003)
    for y, k in ((.262, .012), (.215, -.012), (.168, .012)): t.hoop('leg', y, .0055, PALE, k, n=17)
    # the tunic, wrapped left over right
    L = line([(-.12, 1.54), (-.080, 1.490), (-.050, 1.440), (-.012, 1.376), (.0, 1.376), (.030, 1.420), (.075, 1.492), (.12, 1.54)]); neck_ = lambda P: np.where(Z(P) > -.02, L(P[:, 0]), 1.503) - Y(P)
    t.layer(both(neck_, any_(both(high(.98, 1.52), trunk), both(sleeve, lambda P: .285 - X(P)))), BLUE, lambda P: .0065 + .024 * sm(.18, .285, X(P)) * (1 - .25 * np.cos(round_arm(P))) + .002 * creases(P) * sm(.15, .22, X(P)), ease=14)
    ring = lambda x, r_: [(x, arm_mid(x) + math.cos(a) * r_ - .003, math.sin(a) * r_) for a in np.linspace(0, TAU, 29)]; hem(t, ring(.286, .073), .0075, FUR, holds, .8, .0); t.add(flip(tube(ring(.286, .073), .0075, 6, .8)), FUR)
    trim = lambda pts, off: t.lay([t.front(*p) for p in pts], .0135, FUR, off, .32, 34, 8)
    trim([(-.078, 1.480), (-.050, 1.438), (-.022, 1.394), (.006, 1.350)], .001); trim([(.074, 1.484), (.044, 1.438), (.008, 1.386), (-.030, 1.325), (-.062, 1.255), (-.082, 1.185), (-.090, 1.120)], .003); t.lay([(.076, 1.486, .05), (.066, 1.502, -.02), (.044, 1.508, -.09), (0, 1.510, -.12), (-.044, 1.508, -.09), (-.066, 1.502, -.02), (-.080, 1.484, .05)], .0125, FUR, .002, .4, 26, 8)
    t.layer(along(.480, .716), NAVY, .004); [t.layer(along(a, b), PALE, .003, only=[NAVY]) for a, b in ((.478, .500), (.694, .718))]
    for x in (.545, .60, .65): t.hoop('arm', x, .0024, DEEP, .012, n=15)
    # two skirts that have hung: the lower one light, the upper slit and edged with fur
    solid = (t.V, t.F); H = lambda P: swings(P, .66, 1.0, .88); r1 = hung(skirt(1.05, .49, .232, .34, 11, 52, .012, .075, 13, 1.0), solid, frames=34, mass=.25); lined(t, r1, MIST, H, PALE); t.add(tube(r1[-1], .0042, 6), PALE, H)
    dip = lambda a: .035 * math.cos(a) ** 2 - .020; r2 = over(skirt(1.065, .645, .238, .42, 10, 52, .022, .040, 9, 1.0, dip), join(sheet(r1), solid), .011); lined(t, r2, NAVY, H, DEEP)
    fur = np.vstack([r2[1:, 0], r2[-1], r2[1:, -1][::-1]]); fur = curve(fur[::2], 150); t.add(tube(fur, .0105 * (1 + .17 * np.sin(np.arange(150) * 2.1) + .10 * np.sin(np.arange(150) * 3.7)), 7), FUR, H)
    # a wide belt of leather
    t.layer(both(high(1.045, 1.148), trunk), HIDE, .012); [t.layer(both(high(a, b), trunk), GOLD, .002, only=[HIDE]) for a, b in ((1.047, 1.059), (1.134, 1.146))]; n = 22
    sash = [[t.front(x, y, .004) for x in np.linspace(-w, w, 9)] for y, w in ((1.132, .034), (1.115, .044), (1.095, .047), (1.075, .044), (1.060, .034))]; t.add(sheet(sash[::-1]), NAVY, 'spine'); [t.lay([t.front(x, y0 + k * x) for x in np.linspace(-.046, .046, 7)], .0040, GOLD, .006, .8, 15) for y0, k in ((1.097, -.36), (1.094, .30))]; t.add(move(rot(cyl(.011, .010, 16, .003), x=math.pi / 2), *t.front(0, 1.0955, .009)), GOLD, 'spine')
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
@costume
def bikini(t):
    RED, DEEP, SEA = '#cf2436', '#a01a2a', '#33b4b8'
    inner, outer = line([(1.215, -.02), (1.255, .002), (1.32, .014), (1.450, .052)]), line([(1.215, .150), (1.29, .134), (1.36, .106), (1.450, .070)]); cup = both(frontal, high(1.220, 1.450), lambda P: outer(Y(P)) - X(P), lambda P: X(P) - inner(Y(P)))
    t.layer(both(any_(cup, high(1.216, 1.246)), trunk), RED, .0042, fine=.007, ease=12)                                      # tied round her neck, and made to be surfed in
    for s in (1, -1): t.lay([t.front(s * .061, 1.442), (s * .058, 1.474, .06), (s * .054, 1.500, .02), (s * .044, 1.512, -.05), (s * .012, 1.512, -.085)], .0048, RED, .002, .5, 20); t.lay([(s * .010, 1.512, -.085), (s * .026, 1.480, -.10), (s * .034, 1.430, -.12)], .0036, DEEP, .004, .5, 12)
    t.add(move(size(ball(.0095, n=7), 1.3, .9, .8), *t.hit((0, 1.512, -.5), (0, 1.512, 0), .004)[0]), DEEP, 'neck')
    t.layer(both(lambda P: .990 - Y(P), lambda P: Y(P) - np.where(frontal(P) > 0, .848 + .62 * np.clip(X(P) - .046, 0, .14), .826 + .50 * np.clip(X(P) - .062, 0, .14)), lambda P: .3 - X(P)), RED, .0042, fine=.007, ease=6); t.layer(high(.976, .991), DEEP, .001, only=[RED])
    sole(t, RED, .018, .003)                                                                                                 # sandals
    for s in (1, -1): t.lay([(.143 + s * .040, .030, .035), (.143 + s * .030, .075, .070), (.143, .070, .118)], .0062, DEEP, .002, .45, 14, both=True)
    t.layer(both(left, high(.205, .240)), SEA, .007); t.add(tube([(.150, .222, -.055), (.175, .165, -.115), (.195, .110, -.110), (.185, .130, -.050)], .0050, 6, n=20), SEA, 'shin.L')      # the leash for the board
    h = Hair(t, ['#2b2024', '#35282b', '#231a1e'], .015); long_ = lambda P: hangs(P, 1.43, 1.60)                              # loose, and dried by the wind
    fringe(h, [(.16, -.92, 1.700), (.14, -.66, 1.728), (.12, -.38, 1.750), (.10, .34, 1.752), (.14, .62, 1.730), (.18, .90, 1.702)], .024)
    wave = lambda i, k: .013 * math.sin(i * 1.7 + k * 2.6)
    for i, a in enumerate(np.linspace(1.25, TAU - 1.25, 18)): s, c = math.sin(a), math.cos(a); e = 1.225 + .045 * math.sin(i * 2.7); h.lock([h.at(a, 1.835, .008), h.at(a, 1.775, .021), h.at(a, 1.690, .029), (s * .130 + wave(i, 1), 1.575, c * .124 - .030), (s * .138 + wave(i, 2), 1.480, c * .112 - .052), (s * .134 + wave(i, 3), 1.390, c * .094 - .064), (s * .126 + wave(i, 4), 1.310, c * .082 - .068), (s * .118 + wave(i, 5), e, c * .076 - .078)], .031, long_, .38, 19, prof=(.55, .95, 1, 1.02, 1, .9, .62, .05))
    for s in (1, -1): h.lock([h.at(s * .55, 1.838, .008), h.at(s * 1.10, 1.775, .021), h.at(s * 1.18, 1.690, .026), h.at(s * 1.18, 1.625, .026), (s * .122, 1.510, .062), (s * .110, 1.430, .092), (s * .122, 1.350, .098), (s * .108, 1.285, .108)], .025, long_, .42, 19, prof=(.5, .9, 1, 1, .95, .85, .6, .04))

@costume
def bare(t):
    """Just her, for what the game itself lays on her: src/wardrobe/summer.js."""

BONES = ['hips', 'spine', 'chest', 'neck', 'head'] + [f'{b}.{s}' for s in 'LR' for b in ('shoulder', 'upper_arm', 'forearm', 'hand', 'fingers', 'tips', 'thumb', 'thigh', 'shin', 'foot')]
def pack(t):
    t.slim(); V, N, C, B, S, F = t.done(BONES); kind = np.array([['cloth', 'skin', 'hair'].index(k) for _, k in t.colors])[C[F[:, 0]]]; order = np.argsort(kind, kind='stable'); F = F[order]
    first = np.unique(F.ravel(), return_index=True); rank = first[0][np.argsort(first[1])]; new = np.empty(len(V), int); new[rank] = np.arange(len(rank)); F = new[F]; V, N, C, B, S = (a[rank] for a in (V, N, C, B, S)); assert len(V) < 65536      # in the order they are used: it packs smaller
    step = lambda a: np.diff(a, axis=0, prepend=a[:1] * 0); raw = b''.join(np.ascontiguousarray(a).astype(d).T.tobytes() for a, d in ((step(np.round(V * 15000).astype(int)), '<i2'), (step(F.reshape(-1, 1)), '<i2'), (np.round(N * 127), 'i1'), (C.reshape(-1, 1), 'u1'), (B, 'u1'), (np.round(S * 255), 'u1')))
    return {'count': len(V), 'colors': [c for c, _ in t.colors], 'groups': [int((kind == i).sum() * 3) for i in range(3)], 'data': base64.b64encode(zlib.compress(raw, 9)).decode()}
if __name__ == '__main__':
    path = os.path.join(MODELS, 'costumes.json'); want = sys.argv[1:] or list(SETS); had = json.load(open(path))['sets'] if os.path.exists(path) else {}; old = {k: v for k, v in had.items() if sys.argv[1:] or k not in SETS}      # 'under' is not made here: her shape as it was, under her winter things
    for n in want:
        a = time.time(); t = Tailor(SKIN); SETS[n](t); old[n] = pack(t); print(n, old[n]['count'], 'points', sum(old[n]['groups']) // 3, 'triangles', round(time.time() - a, 1), 's', flush=True)
    json.dump({'head': {'grow': GROW, 'sink': SINK, 'chin': CHIN}, 'arms': ARMS, 'bones': BONES, 'sets': old}, open(path, 'w'), separators=(',', ':'))
