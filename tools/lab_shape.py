"""How much rounder or slimmer lab Lily's top, shorts and legs have to be for the body she has in her costumes (body() in costume_kit.py).

Her lab clothes are a model of their own (lab_outfit.py). This measures both, height by height and all the way round, and writes how many times as far out each point goes. The game does it: src/lab/figure.js
    python tools/lab_shape.py          writes assets/models/lily_shape.json; run it again after a change to body()
"""
import json, os, struct, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, costume_kit as K

ROUND = 24; TURN = np.arange(ROUND) / ROUND * K.TAU
def parts(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; out = {}
    def read(i): a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC3': 3}[a['type']]; return np.frombuffer(B, {5126: 'f4', 5123: 'u2', 5125: 'u4'}[a['componentType']], k * a['count'], v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    for o in j['nodes']:
        if 'mesh' in o and 'skin' in o: p = j['meshes'][o['mesh']]['primitives'][0]; out[o['name']] = (read(p['attributes']['POSITION']).astype(float), read(p['indices']).reshape(-1, 3).astype(int))
    return out
def cut(m, y):
    """Where her outside is at a height: points of (x, z)."""
    T = m[0][m[1]]; d = T[:, :, 1] - y; out = []
    for a, b in ((0, 1), (1, 2), (2, 0)): s = d[:, a] * d[:, b] < 0; out.append(T[s, a] + (T[s, b] - T[s, a]) * (d[s, a] / (d[s, a] - d[s, b]))[:, None])
    return np.vstack(out)[:, [0, 2]]
def far(p, at=(0, 0)):
    """How far out it is each way from `at`, for cloth pulled tight round it. Angle 0 is in front, a quarter turn is her left."""
    p = p - np.array(at); a = np.linspace(0, K.TAU, 360, endpoint=False); s = (p @ np.stack([np.sin(a), np.cos(a)])).max(0); c = np.cos(TURN[:, None] - a[None]); return np.where(c > .05, s[None] / np.maximum(c, .05), 9).min(1)
def drape(y, k):
    """Under her chest the top falls to her waist, and doesn't go in after every curve."""
    front = np.clip(np.cos(TURN), 0, 1) ** .5; wide = np.exp(-((y[:, None] - y[None]) / .034) ** 2); soft = wide / wide.sum(1, keepdims=True) @ k; much = (K.sm(1.06, 1.14, y) * (1 - K.sm(1.31, 1.36, y)))[:, None] * front[None]; return k + (soft - k) * much
def even(k): return np.array([(np.roll(r, 1) + 2 * r + np.roll(r, -1)) / 4 for r in k])

if __name__ == '__main__':
    new, old = K.body(), parts(os.path.join(K.MODELS, 'lily_lab.glb')); both = lambda k: (k + k[:, (-np.arange(ROUND)) % ROUND]) / 2
    ty = np.round(np.arange(.86, 1.361, .02), 3); trunk = []; out = []
    for y in ty:
        n = cut(new, y); n = n[np.abs(n[:, 0]) < .17 if y > 1.3 else np.abs(n[:, 0]) < .3]; o = np.vstack([cut(old[p], y) for p in ('TOP', 'SHORTS') if old[p][0][:, 1].min() < y < old[p][0][:, 1].max()]); out.append(far(n) + (.009 if y < 1.01 else .004)); trunk.append(out[-1] / far(o))
    ly = np.round(np.arange(.42, .781, .03), 3); leg, mid = [], []
    for y in ly:
        n = cut(new, y); n = n[n[:, 0] > 0]; o = cut(old['LEGS' if y > .56 else 'SOCKS'], y); o = o[o[:, 0] > 0]; c, m = [((q.min(0) + q.max(0)) / 2) for q in (n, o)]; mid.append(m); leg.append((far(n, c) + (0 if y > .56 else .004)) / far(o, m))
    data = {'trunk': {'y': ty.tolist(), 'k': both(drape(ty, even(trunk))).round(3).tolist()}, 'out': {'y': ty.tolist(), 'k': both(even(out)).round(3).tolist()}, 'leg': {'y': ly.tolist(), 'mid': np.round(mid, 4).tolist(), 'k': even(leg).round(3).tolist()}}
    json.dump(data, open(os.path.join(K.MODELS, 'lily_shape.json'), 'w'), separators=(',', ':'))
    for n in ('trunk', 'leg'): print(n); [print(y, 'front %.2f side %.2f back %.2f in %.2f' % (k[0], k[ROUND // 4], k[ROUND // 2], k[3 * ROUND // 4])) for y, k in zip(data[n]['y'], data[n]['k'])]
