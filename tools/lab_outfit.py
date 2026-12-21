"""Lily's frame and lab clothes, built with the tools in build_rider_sheet.py: a white coat slipped off her shoulders, over a fitted top, denim shorts and long socks, and goggles."""
import math
from mathutils import Vector

WIDER, HIGHER, HEAD_DROP = .020, .034, .034       # m her shoulders move out and up, and her head down, from the shared rig

_smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))

def fit_arms(part):
    """Move something worn on the arms along with the raised shoulders."""
    for v in part.v: v.x += WIDER * (1 if v.x > 0 else -1); v.z += HIGHER

def fit_torso(part, bust=True):
    """Lift the shoulder line, and shape the front of the chest."""
    for v in part.v:
        k = _smooth(.05, .14, abs(v.x)) * _smooth(1.33, 1.42, v.z)
        if bust and v.y < 0:
            e = ((abs(v.x) - .064) / .046) ** 2 + ((v.z - 1.338) / (.036 if v.z < 1.338 else .050)) ** 2
            v.y -= .024 * math.exp(-e) * min(1, -v.y / .05)
        v.x += WIDER * k * (1 if v.x > 0 else -1); v.z += HIGHER * k

def build(g):
    Part, ring, lin, mix = g['Part'], g['ring'], g['lin'], g['mix']
    w_torso, w_arm, w_hood, one, smooth, side = g['w_torso'], g['w_arm'], g['w_hood'], g['one'], g['smooth'], g['side']
    COAT, SHADE, KNIT, BRASS, INK = lin('e6e4df'), lin('c9c8c8'), lin('2d2d35'), lin('b98a3e'), lin('26303a')

    def w_coat(v):  # the skirt follows the hips, and the thighs a little
        if v.z > 1.06: return w_torso(v)
        t = (1 - smooth(.66, 1.0, v.z)) * smooth(.02, .12, abs(v.x)) * .45
        return {'hips': 1 - t, f'thigh.{side(v)}': t}

    SKIN = g['SKIN']
    # ---------------------------------------------------------------- top: fitted, wide neckline, three buttons, a cream layer under it
    T = [(.985, .128, .098, .104), (1.03, .114, .090, .092), (1.08, .101, .083, .083), (1.125, .096, .081, .081), (1.17, .100, .084, .084), (1.215, .109, .089, .090), (1.25, .117, .093, .094),
         (1.28, .125, .099, .098), (1.305, .131, .104, .101), (1.33, .135, .107, .103), (1.355, .138, .107, .104), (1.38, .139, .104, .104)]
    K = Part('TOP', w_torso)
    rows = [ring(0, 0, *t, n=30, jitter=.002) for t in T]
    def neck(lift, w, f, b):  # the neckline: level at the front with a small notch, higher behind
        out = []
        for x, y, z in ring(0, 0, 0, w, f, b, n=30):
            front = max(0, -y / f)
            out.append((x, y, 1.416 + lift - .014 * (1 - front) - .016 * max(0, 1 - abs(x) / .035) * (y < 0)))
        return out
    K.loft(rows + [neck(0, .137, .099, .101), neck(.003, .131, .093, .096)], KNIT, vary=.06)
    def front(z):
        for (z0, _, f0, _), (z1, _, f1, _) in zip(T, T[1:]):
            if z0 <= z <= z1: return -(f0 + (f1 - f0) * (z - z0) / (z1 - z0))
        return -T[-1][2]
    for z in (1.385, 1.362, 1.339): K.box((0, front(z) - .002, z), (.009, .006, .009), lin('55555c'))
    U = Part('CAMI', w_torso)
    U.loft([ring(0, 0, z, w, f, b, n=30) for z, w, f, b in ((1.35, .130, .102, .096), (1.385, .131, .099, .096))] + [[(x * .96, y * .955, z + .009) for x, y, z in neck(0, .134, .099, .096)]], lin('efe6d6'), vary=.03)
    # shoulders and collarbones
    N = Part('SKIN_chest', w_torso)
    N.loft([ring(0, .002 * i, z, w, f, b, n=20) for i, (z, w, f, b) in enumerate(((1.36, .128, .092, .092), (1.40, .132, .089, .092), (1.428, .128, .080, .088), (1.452, .108, .070, .080), (1.474, .078, .056, .068), (1.498, .052, .046, .054), (1.525, .041, .041, .046), (1.552, .038, .039, .043)))], SKIN, vary=.02)
    # bare shoulders, then the top's long sleeves
    A0 = Part('SKIN_arms', w_arm, smooth=True)
    J0 = Part('SKIN_joint', g['sided']('upper_arm'), smooth=True)
    E = Part('TOP_sleeves', w_arm)
    for s in (1, -1):
        A0.loft([g['tube_x'](s, x, r, 14) for x, r in ((.085, .046), (.12, .050), (.16, .051), (.20, .048), (.25, .045))], SKIN, vary=.0)
        J0.loft([[(s * (.158 + .049 * math.cos(p)), .049 * math.sin(p) * math.cos(q), 1.385 + .049 * math.sin(p) * math.sin(q)) for q in [2 * math.pi * k / 14 for k in range(14)]] for p in [math.pi * k / 8 for k in range(1, 8)]], SKIN, caps=(True, True), vary=.0)
        E.loft([g['tube_x'](s, x, r, 12) for x, r in ((.204, .046), (.202, .053), (.222, .054), (.224, .050), (.27, .049), (.33, .048))], KNIT, vary=.06)

    # ---------------------------------------------------------------- denim shorts with rolled cuffs, bare knees, long cream socks
    DENIM, PALE, SOCK = lin('43608a'), lin('8ea6c4'), lin('ece4d4')
    w_hips, w_leg = g['w_hips'], g['w_leg']
    Q = Part('SHORTS', w_hips)
    Q.loft([ring(0, y, z, w, f, b, n=18, jitter=.006) for z, w, f, b, y in ((1.012, .121, .095, .098, 0), (.985, .131, .099, .106, .002), (.94, .149, .104, .118, .004), (.89, .163, .106, .124, .006), (.85, .168, .104, .120, .006), (.82, .160, .092, .104, .004), (.795, .11, .06, .07, 0))], DENIM, caps=(False, True), vary=.07)
    Q.loft([ring(0, 0, z, w, d, d + .003, n=18) for z, w, d in ((.988, .131, .101), (.992, .134, .104), (1.018, .124, .099), (1.021, .118, .093))], mix(DENIM, INK, .25), vary=.05)
    Q.box((0, -.103, 1.004), (.012, .008, .012), BRASS); Q.box((0, -.106, .945), (.008, .008, .085), mix(DENIM, INK, .35))
    for s in (1, -1):
        Q.box((s * .092, -.092, .962), (.05, .008, .006), PALE, turn=None)
        Q.box((s * .070, .126, .905), (.075, .010, .078), mix(DENIM, INK, .18))
    V = Part('SHORTS_legs', w_leg)
    leg = lambda s, z, x, w, d, y=.004, n=14: ring(s * x, y, z, w, d, n=n)
    M = Part('LEGS', w_leg, smooth=True); O2 = Part('SOCKS', w_leg)
    LEG = [(.85, .090, .078, .090), (.78, .097, .076, .086), (.70, .105, .069, .078), (.62, .112, .061, .069), (.56, .116, .055, .062), (.51, .120, .053, .060), (.46, .124, .050, .056),
           (.40, .129, .053, .060), (.34, .135, .054, .062), (.27, .141, .047, .053), (.21, .144, .040, .044), (.17, .143, .035, .038)]
    for s in (1, -1):
        V.loft([leg(s, .87, .088, .084, .102), leg(s, .82, .092, .087, .101), leg(s, .775, .096, .087, .098)], DENIM, vary=.07)
        V.loft([leg(s, .790, .095, .088, .099), leg(s, .788, .095, .094, .105), leg(s, .752, .098, .094, .104), leg(s, .750, .098, .080, .090)], PALE, vary=.05)
        M.loft([leg(s, z, x, w, d) for z, x, w, d in LEG if z >= .5], SKIN, vary=.0)
        sock = [(z, x, w + .004, d + .004) for z, x, w, d in LEG if z < .6]
        O2.loft([leg(s, .588, .114, .064, .071), leg(s, .586, .114, .066, .073), leg(s, .562, .116, .063, .070)] + [leg(s, *q) for q in sock], SOCK, vary=.035)
    V.box((-.082, -.101, .836), (.036, .008, .022), lin('cdd6e0'))                       # a worn patch

    # ---------------------------------------------------------------- coat: a sheet with thickness, wrapped round and open in front
    C = Part('COAT', w_coat)
    H = [  # z, half width, front, back, half the opening in degrees
        (.70, .222, .158, .180, 47), (.74, .219, .156, .177, 46), (.82, .210, .148, .168, 43), (.90, .194, .138, .157, 39), (.99, .162, .124, .134, 33),
        (1.07, .131, .112, .114, 30), (1.125, .126, .108, .112, 31), (1.18, .138, .112, .120, 36), (1.23, .158, .118, .134, 46), (1.268, .176, .122, .150, 60)]
    def at(z, w, f, b, deg, inset=0):  # one point of the wrap; deg 0 is the front, + toward her left
        a = math.radians(deg); c, s = math.sin(a), -math.cos(a)
        x = math.copysign(abs(c) ** .87, c) * (w - inset); y = math.copysign(abs(s) ** .87, s) * ((b if s > 0 else f) - inset)
        return (x, y + .002, z - .030 * smooth(1.12, 1.26, z) * (.5 - .5 * math.cos(a)))         # sags across her back
    rows, n = [], 22
    for i, (z, w, f, b, o) in enumerate(H):
        hang = 1 - smooth(.75, 1.02, z)
        degs = [o + (360 - 2 * o) * k / (n - 1) for k in range(n)]
        fold = [1 + .035 * hang * math.sin(5 * math.radians(d) + 1) for d in degs]
        outer = [at(z, w * m, f * m, b * m, d) for d, m in zip(degs, fold)]
        inner = [at(z, w * m, f * m, b * m, d, .009) for d, m in zip(degs, fold)]
        rows.append(outer + inner[::-1])
    C.loft(rows, COAT, vary=.045)
    def on(z, deg, lift=0):  # a point on the coat's surface
        for a, b in zip(H, H[1:]):
            if a[0] <= z <= b[0]:
                t = (z - a[0]) / (b[0] - a[0]); w, f, k = (a[i] + (b[i] - a[i]) * t for i in (1, 2, 3))
                return Vector(at(z, w, f, k, deg, -lift))
    def edge(z):
        for a, b in zip(H, H[1:]):
            if a[0] <= z <= b[0]: return a[4] + (b[4] - a[4]) * (z - a[0]) / (b[0] - a[0])
    def patch(z0, z1, d0, d1, lift, col, vary=.03):  # a panel sewn on
        zs, ds = [z0 + (z1 - z0) * i / 3 for i in range(4)], [d0 + (d1 - d0) * i / 3 for i in range(4)]
        for l0, l1 in ((lift, lift),): C.loft([[on(z, d, l0) for d in ds] for z in zs], col, vary=vary, closed=False)
        rim = [on(z0, d, lift) for d in ds] + [on(z, d1, lift) for z in zs[1:]] + [on(z1, d, lift) for d in ds[::-1][1:]] + [on(z, d0, lift) for z in zs[::-1][1:-1]]
        low = [on(z0, d) for d in ds] + [on(z, d1) for z in zs[1:]] + [on(z1, d) for d in ds[::-1][1:]] + [on(z, d0) for z in zs[::-1][1:-1]]
        C.loft([rim, low], SHADE, vary=.03)
    for s in (1, -1):
        patch(.80, .925, s * 56, s * 88, .010, COAT); patch(.915, .945, s * 54, s * 90, .015, SHADE)                 # hip pockets
        # lapel: a pointed flap folded back from the opening
        zs = [.99, 1.06, 1.12, 1.18, 1.235]; wide = [1, 9, 17, 24, 16]
        C.loft([[on(z, s * (edge(z) - 1), .005), on(z, s * (edge(z) + k * .5), .014), on(z, s * (edge(z) + k), .009)] for z, k in zip(zs, wide)], SHADE, vary=.03, closed=False)
        for z in (.90, .96): C.box(on(z, s * (edge(z) + 4), .004) if s > 0 else on(z, s * (edge(z) + 4), .001), (.014, .007, .014), INK if s > 0 else SHADE)
    C.box(on(.965, 66, .014), (.008, .008, .06), lin('d9693a')); C.box(on(.965, 73, .014), (.008, .008, .052), lin('2f6fb0'))   # pens in the hip pocket
    b = on(1.02, -52, .010); C.box(b, (.046, .008, .034), lin('f6f3ea')); C.box(b + Vector((0, -.003, .012)), (.047, .007, .011), lin('d9693a'))   # name badge
    # belt across the back
    C.loft([[on(z, d, .008) for d in range(130, 231, 10)] for z in (1.055, 1.095)], SHADE, vary=.03, closed=False)

    # the collar, slid down to a soft roll from arm to arm behind her
    D = Part('COAT_collar', w_torso)
    secs = []
    for i in range(23):
        d = 62 + 236 * i / 22; c = on(1.268, d); q = Vector((c.x, c.y, 0)).normalized(); back = .5 - .5 * math.cos(math.radians(d))
        secs.append([c + q * o + Vector((0, 0, h)) for o, h in ((-.012, -.004), (-.006, .020), (.012, .026), (.030, .010), (.036 + .010 * back, -.030 - .035 * back), (.026 + .010 * back, -.034 - .035 * back), (.012, -.006))])
    D.loft(secs, COAT, caps=(True, True), vary=.05)

    # ---------------------------------------------------------------- sleeves bunched on her upper arms, with turned-up cuffs
    S = Part('COAT_sleeves', w_arm); W = Part('COAT_web', w_arm)
    A = [(.250, .058), (.254, .069), (.285, .075), (.315, .064), (.345, .073), (.38, .063), (.415, .068), (.46, .060), (.52, .058), (.58, .056), (.625, .055)]
    for s in (1, -1):
        S.loft([g['tube_x'](s, x, r, 12, .007 * (1 if i % 2 else -1), i * 1.3, .03) for i, (x, r) in enumerate(A)], COAT, vary=.06)
        # cloth between sleeve and coat: one side moves with the arm, the other with her chest, so it folds and stretches
        arm = [Vector((s * .262, -.066 * math.cos(t), 1.372 - .066 * math.sin(t))) + Vector((s * WIDER, 0, HIGHER)) for t in [math.pi * k / 7 for k in range(8)]]
        rim = [on(1.262, s * (64 + 66 * k / 7), .004) for k in range(8)]
        ids = W.loft([arm, [a.lerp(b, .5) for a, b in zip(arm, rim)], rim], COAT, vary=.05, closed=False)
        for row, k in zip(ids, (1, .5, 0)):
            for i in row: W.own[i] = {f"upper_arm.{'L' if s > 0 else 'R'}": k, 'chest': 1 - k}
        S.loft([g['tube_x'](s, x, r, 12) for x, r in ((.588, .054), (.590, .063), (.640, .062), (.642, .046), (.60, .044))], SHADE, vary=.04)
        S.loft([g['tube_x'](s, x, r, 10) for x, r in ((.62, .040), (.668, .038), (.672, .032))], KNIT, vary=.06)                       # knit cuff
        S.loft([g['tube_x'](s, x, r, 8) for x, r in ((.655, .031), (.70, .033))], g['SKIN'], vary=.03)

    # ---------------------------------------------------------------- goggles pushed up into her hair
    O = Part('GOGGLES', one('head'))
    tilt = math.radians(38); fwd = Vector((0, -math.cos(tilt), math.sin(tilt))); up = Vector((0, math.sin(tilt), math.cos(tilt))); X = Vector((1, 0, 0))
    disc = lambda c, r, k=10: [c + X * (r * math.cos(2 * math.pi * i / k)) + up * (r * .86 * math.sin(2 * math.pi * i / k)) for i in range(k)]
    for s in (1, -1):
        c = Vector((s * .037, -.098, 1.858))
        O.loft([disc(c - fwd * .020, .038), disc(c + fwd * .004, .038), disc(c + fwd * .016, .034), disc(c + fwd * .016, .027)], BRASS, vary=.08)
        O.loft([disc(c + fwd * .010, .028), disc(c + fwd * .014, .018)], lin('58c7c9'), caps=(False, True), vary=.10)
    O.box((0, -.110, 1.868), (.02, .014, .012), BRASS)
    strap = []
    for i in range(19):  # round the back, under the bun
        a = math.radians(-128 + 256 * i / 18); back = .5 + .5 * math.cos(a)
        c = Vector((.106 * math.sin(a), .012 + .125 * math.cos(a) , 1.842 - .062 * back)); d = Vector((math.sin(a), math.cos(a), 0))
        strap.append([c + Vector((0, 0, h)) + d * k for h, k in ((-.011, 0), (-.011, .006), (.011, .006), (.011, 0))])
    O.loft(strap, INK, caps=(True, True), vary=.06)
    for p in (K, U, N): fit_torso(p)
    for p in (A0, J0, E, S): fit_arms(p)
    return (K, U, N, A0, J0, E, Q, V, M, O2, C, D, S, W, O)
