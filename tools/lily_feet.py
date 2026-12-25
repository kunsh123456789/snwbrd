"""Her bare feet: sculpted as rounded shapes run together, skinned over, and kept as the 'feet' set in assets/models/costumes.json.

    pip install numpy scipy scikit-image trimesh rtree fast-simplification
    python tools/lily_feet.py

Rest pose, metres, y up, +z the way she faces. Made for her left foot (+x) and turned over for the right. At ANKLE they
meet the legs of the 'bare' body, which is left alone: shoes are still made round its plain foot (src/wardrobe/summer.js).
"""
import base64, json, os, zlib
import numpy as np, trimesh, fast_simplification
from scipy.interpolate import RegularGridInterpolator
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'models', 'costumes.json')
ANKLE, OVER, STEP, FACES, NAIL = 0.158, 0.001, 0.0011, 3000, '#efc3b2'
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

# ---- the file (see `pack` in tools/costumes.py)
def load(s):
    raw = zlib.decompress(base64.b64decode(s['data'])); n, ni, o = s['count'], sum(s['groups']), 0; out = []
    for t, c, w, run in (('<i2', n, 3, 1), ('<i2', ni, 1, 1), ('i1', n, 3, 0), ('u1', n, 1, 0), ('u1', n, 4, 0), ('u1', n, 4, 0)):
        a = np.frombuffer(raw, t, c * w, o).reshape(w, c).astype(np.int64); o += c * w * np.dtype(t).itemsize; out.append((np.cumsum(a, 1) if run else a).T)
    P, I, N, C, B, W = out; return ((P + 32768) % 65536 - 32768) / 15000, (I % 65536).reshape(-1, 3), N / 127, C[:, 0], B, W / np.maximum(W.sum(1, keepdims=True), 1)
def pack(s, P, F, N, C, B, W):
    step = lambda a: np.diff(a, axis=0, prepend=a[:1] * 0)
    raw = b''.join(np.ascontiguousarray(a).astype(d).T.tobytes() for a, d in ((step(np.round(P * 15000).astype(int)), '<i2'), (step(F.reshape(-1, 1)), '<i2'), (np.round(N * 127), 'i1'), (C.reshape(-1, 1), 'u1'), (B, 'u1'), (np.round(W * 255), 'u1')))
    s.update(count=len(P), groups=[0, F.size, 0], data=base64.b64encode(zlib.compress(raw, 9)).decode())

# ---- the sculpting: how far outside of a shape each point is
def join(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k / 4
def cut(a, b, k): return -join(-a, b, k)                        # a without b
def rod(p, a, b, ra, rb):                                       # thicker at one end than at the other
    a, b = np.array(a), np.array(b); d = b - a; t = np.clip((p - a) @ d / (d @ d), 0, 1); return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def egg(p, c, r): q = (p - np.array(c)) / np.array(r); k = np.linalg.norm(q, axis=-1); return (k - 1) * np.min(r) * np.maximum(1, k * 0 + 1)

# each toe: the ball it grows from, its knuckle, its tip, each [x, y, z, radius]; and its nail: half as wide, how long
TOES = [
    ([.1200, .0215, .1270, .0185], [.1175, .0195, .1540, .0118], [.1180, .0148, .1790, .0124], (.0076, .0132)),
    ([.1365, .0205, .1320, .0150], [.1375, .0222, .1560, .0086], [.1382, .0118, .1795, .0088], (.0054, .0086)),
    ([.1505, .0190, .1280, .0138], [.1518, .0204, .1510, .0080], [.1525, .0110, .1715, .0082], (.0048, .0078)),
    ([.1630, .0170, .1200, .0128], [.1643, .0184, .1415, .0076], [.1650, .0103, .1600, .0077], (.0046, .0070)),
    ([.1735, .0155, .1090, .0122], [.1758, .0166, .1275, .0075], [.1752, .0096, .1440, .0076], (.0039, .0058)),
]
def foot(p, leg):
    d = egg(p, (.1405, .0310, -.0475), (.0275, .0310, .0320))                                                            # heel
    d = join(d, rod(p, (.1390, .1650, -.0030), (.1395, .0680, .0060), .0272, .0275), .026)                                 # ankle
    d = join(d, rod(p, (.1390, .1650, -.0200), (.1410, .0500, -.0530), .0225, .0200), .024)                                # and the tendon down to her heel
    d = join(d, rod(p, (.1390, .0540, -.0200), (.1480, .0300, .0650), .0290, .0230), .022)                                 # the middle
    for (b, k, t, _), up in zip(TOES, (.0740, .0745, .0715, .0660, .0590)):                                                # over the instep, a bone to each toe
        root = (.1390 + (b[0] - .1390) * .42, up - .0240, .0250); d = join(d, rod(p, root, b[:3], .0225, b[3]), .026)
    d = join(d, rod(p, (.1560, .0230, -.0350), (.1710, .0165, .0950), .0190, .0130), .018)                                 # the outer edge
    d = join(d, egg(p, (.1205, .0190, .1220), (.0205, .0165, .0220)), .010)                                                # the ball of it
    for c, r in (((.1172, .0950, -.0060), .0095), ((.1640, .0860, -.0120), .0095)): d = join(d, np.linalg.norm(p - np.array(c), axis=-1) - r, .024)
    d = cut(d, egg(p, (.1060, -.0060, .0330), (.0270, .0270, .0480)), .022)                                                # the arch, open on the inside
    for c in ((.1060, .0700, -.0500), (.1720, .0640, -.0400)): d = cut(d, np.linalg.norm(p - np.array(c), axis=-1) - .0060, .022)  # beside the tendon
    toes = None
    for b, k, t, _ in TOES:
        one = join(rod(p, b[:3], k[:3], k[3] * 1.02, k[3]), rod(p, k[:3], t[:3], k[3] * .96, t[3]), .004); toes = one if toes is None else join(toes, one, .0009)
    d = join(d, toes, .0056)
    d = cut(d, p[..., 1] - .0030, .0050)                                                                                   # flat where she stands on it
    k = sm(.122, .154, p[..., 1]); return d * (1 - k) + leg(p) * k

def build(P, F):
    body = trimesh.Trimesh(P, F, process=True); lo, hi = np.array([.088, -.002, -.098]), np.array([.202, ANKLE + OVER, .206])
    g = [np.arange(a, b + .003, .003) for a, b in zip((lo[0], .080, lo[2]), (hi[0], hi[1] + .003, .070))]; G = np.stack(np.meshgrid(*g, indexing='ij'), -1)
    near = RegularGridInterpolator(g, -trimesh.proximity.signed_distance(body, G.reshape(-1, 3)).reshape(G.shape[:3]), bounds_error=False, fill_value=None)
    leg = lambda p: near(np.clip(p.reshape(-1, 3), [a[0] for a in g], [a[-1] for a in g])).reshape(p.shape[:-1])
    f = lambda p: foot(p, leg); ax = [np.arange(a, b + 1e-9, STEP) for a, b in zip(lo, hi)]; V, T, _, _ = marching_cubes(f(np.stack(np.meshgrid(*ax, indexing='ij'), -1)), 0, spacing=(STEP,) * 3); V = V + lo
    grad = lambda p: (lambda n: n / np.linalg.norm(n, axis=1, keepdims=True))(np.stack([f(p + e) - f(p - e) for e in np.eye(3) * .0006], 1))
    V, T = fast_simplification.simplify(V.astype(np.float32), T.astype(np.int32), target_count=FACES, agg=3); V = V.astype(float)
    inner = V[:, 1] < ANKLE + OVER - .0005
    for _ in range(4): V[inner] -= (f(V) [:, None] * grad(V))[inner]
    top = V[:, 1] > ANKLE - .012; on = trimesh.proximity.closest_point(body, V[top])[0]; V[top] += (on - V[top]) * sm(ANKLE - .012, ANKLE - .003, V[top, 1])[:, None]
    m = trimesh.Trimesh(V, T, process=True); V, T, N = m.vertices.copy(), m.faces.copy(), grad(m.vertices)
    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]
    if np.einsum('ij,ij->i', np.cross(b - a, c - a), N[T[:, 0]]).sum() < 0: T = T[:, ::-1]
    nails = []
    for _, k, t, (wide, long) in TOES:                                                                                       # a plate on each toe, sunk in at its edge
        way = np.array(t[:3]) - k[:3]; way[0] *= .5; way /= np.linalg.norm(way); up = np.array([0, 1., .42]); up -= way * (up @ way) * .8; up /= np.linalg.norm(up); aside = np.cross(up, way); aside /= np.linalg.norm(aside); mid = np.array(t[:3]) + way * t[3] * .16
        nu, nv = 9, 8; u, v = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(-1, 1, nv)); r = np.maximum(np.abs(u), np.abs(v)); q = np.hypot(u, v); s = np.where(q > 0, r / np.maximum(q, 1e-9), 1) ** .62; X, Y = u * s * wide, v * s * long / 2
        p = (mid + up * .02 + X[..., None] * aside + Y[..., None] * way).reshape(-1, 3)
        for _ in range(60): p = p - up * (np.clip(f(p), -.004, .004) * .9)[:, None]
        n = grad(p); p = p + n * (np.where(r.ravel() > .99, -.0006, .0008))[:, None]; I = np.arange(nu * nv).reshape(nv, nu); q = np.concatenate([np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:]], -1).reshape(-1, 3), np.stack([I[:-1, :-1], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 3)])
        if np.einsum('ij,ij->i', np.cross(p[q[:, 1]] - p[q[:, 0]], p[q[:, 2]] - p[q[:, 0]]), n[q[:, 0]]).sum() < 0: q = q[:, ::-1]
        nails.append((p, q, n))
    return V, T, N, nails

def main():
    d = json.load(open(FILE)); s = d['sets']['bare']; P, F, N, C, B, W = load(s)
    left = P[:, 0] > 0; V, T, M, nails = build(P, F); hold, near = cKDTree(P[left & (P[:, 1] < .24)]), np.flatnonzero(left & (P[:, 1] < .24)); L, R = (d['bones'].index(x) for x in ('foot.L', 'foot.R')); SL, SR = (d['bones'].index(x) for x in ('shin.L', 'shin.R'))
    up = V[:, 1] > ANKLE - .012; k = sm(ANKLE - .012, ANKLE - .002, V[up, 1])[:, None]; _, i = hold.query(V[up], 3); M[up] = M[up] * (1 - k) + N[near[i]].mean(1) * k # lit like her leg where they meet
    parts = []
    def was(q): dist, i = hold.query(q, 4); k = 1 / np.maximum(dist, 1e-5) ** 2; k /= k.sum(1, keepdims=True); return (np.where(B[near[i]] == L, W[near[i]], 0).sum(-1) * k).sum(1)
    for sd in (1, -1):
        for v, t, m, col in [(V, T, M, 0)] + [(*x, 1) for x in nails]:
            k = was(v); bones = np.zeros((len(v), 4), int); bones[:, 0], bones[:, 1] = (L, SL) if sd > 0 else (R, SR); ws = np.zeros((len(v), 4)); ws[:, 0], ws[:, 1] = k, 1 - k
            parts.append((v * [sd, 1, 1], m * [sd, 1, 1], np.full(len(v), col), bones, ws, t if sd > 0 else t[:, ::-1]))
    at = np.cumsum([0] + [len(x[0]) for x in parts]); P, N, C, B, W = (np.concatenate([x[i] for x in parts]) for i in range(5)); F = np.concatenate([x[5] + o for x, o in zip(parts, at)]); N = N / np.linalg.norm(N, axis=1, keepdims=True)
    s = d['sets']['feet'] = dict(colors=[s['colors'][0], NAIL]); pack(s, P, F, N, C, B, W); json.dump(d, open(FILE, 'w'), separators=(',', ':')); print(len(P), 'points,', len(F), 'triangles;', len(T), 'in a foot; lowest', P[:, 1].min().round(4), 'furthest', P[P[:, 1] < .1][:, 2].max().round(4), 'wide', np.abs(P[P[:, 1] < .05][:, 0]).min().round(4), np.abs(P[P[:, 1] < .05][:, 0]).max().round(4))

if __name__ == '__main__': main()
