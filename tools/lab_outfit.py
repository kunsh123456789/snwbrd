"""Lily's lab clothes, built with the tools in build_rider_sheet.py: a white coat worn open over a fitted top, denim shorts and long socks, and goggles."""
import math
from mathutils import Vector

def build(g):
    Part, ring, lin, mix = g['Part'], g['ring'], g['lin'], g['mix']
    w_torso, w_arm, w_hood, one, smooth, side = g['w_torso'], g['w_arm'], g['w_hood'], g['one'], g['smooth'], g['side']
    COAT, SHADE, KNIT, BRASS, INK = lin('e6e4df'), lin('c9c8c8'), lin('1e1e23'), lin('b98a3e'), lin('26303a')

    def w_coat(v):  # the skirt follows the hips, and the thighs a little
        if v.z > 1.06: return w_torso(v)
        t = (1 - smooth(.66, 1.0, v.z)) * smooth(.02, .12, abs(v.x)) * .45
        return {'hips': 1 - t, f'thigh.{side(v)}': t}

    SKIN = g['SKIN']
    # ---------------------------------------------------------------- top: fitted, wide neckline, three buttons, a cream layer under it
    T = [(.985, .128, .098, .104), (1.03, .114, .090, .092), (1.08, .101, .083, .083), (1.125, .096, .081, .081), (1.17, .100, .085, .084), (1.215, .110, .093, .090),
         (1.26, .122, .105, .096), (1.30, .133, .119, .101), (1.335, .141, .128, .104), (1.365, .145, .124, .105), (1.395, .144, .110, .104)]
    K = Part('TOP', w_torso)
    rows = [ring(0, 0, *t, n=20, jitter=.004) for t in T]
    def neck(lift, w, f, b):  # the neckline: level at the front with a small notch, higher behind
        out = []
        for x, y, z in ring(0, 0, 0, w, f, b, n=20):
            front = max(0, -y / f)
            out.append((x, y, 1.424 + lift + .022 * (1 - front) - .020 * max(0, 1 - abs(x) / .035) * (y < 0)))
        return out
    K.loft(rows + [neck(0, .139, .102, .101), neck(.003, .133, .096, .096)], KNIT, vary=.06)
    def front(z):
        for (z0, _, f0, _), (z1, _, f1, _) in zip(T, T[1:]):
            if z0 <= z <= z1: return -(f0 + (f1 - f0) * (z - z0) / (z1 - z0))
        return -T[-1][2]
    for z in (1.385, 1.362, 1.339): K.box((0, front(z) - .002, z), (.009, .006, .009), lin('55555c'))
    U = Part('CAMI', w_torso)
    U.loft([ring(0, 0, z, w, f, b, n=20) for z, w, f, b in ((1.36, .134, .112, .096), (1.40, .134, .104, .096))] + [[(x * .96, y * .955, z + .009) for x, y, z in neck(0, .134, .100, .096)]], lin('efe6d6'), vary=.03)
    # shoulders and collarbones
    N = Part('SKIN_chest', w_torso)
    N.loft([ring(0, .002 * i, z, w, f, b, n=16) for i, (z, w, f, b) in enumerate(((1.38, .128, .092, .090), (1.42, .126, .088, .090), (1.452, .114, .078, .086), (1.480, .088, .064, .074), (1.506, .062, .052, .060), (1.530, .046, .044, .050), (1.552, .038, .039, .043)))], SKIN, vary=.03)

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
        (1.07, .130, .112, .112, 29), (1.125, .121, .108, .106, 28), (1.19, .130, .116, .110, 28), (1.25, .146, .131, .117, 29), (1.31, .160, .147, .123, 31),
        (1.36, .168, .148, .127, 33), (1.41, .168, .128, .124, 34), (1.452, .138, .106, .112, 35), (1.482, .098, .090, .098, 36)]
    def at(z, w, f, b, deg, inset=0):  # one point of the wrap; deg 0 is the front, + toward her left
        a = math.radians(deg); c, s = math.sin(a), -math.cos(a)
        x = math.copysign(abs(c) ** .87, c) * (w - inset); y = math.copysign(abs(s) ** .87, s) * ((b if s > 0 else f) - inset)
        return (x, y + .002, z)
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
        zs = [1.205, 1.27, 1.33, 1.385, 1.43]; wide = [2, 12, 20, 25, 14]
        C.loft([[on(z, s * (edge(z) - 1), .006), on(z, s * (edge(z) + k * .5), .016), on(z, s * (edge(z) + k), .010)] for z, k in zip(zs, wide)], SHADE, vary=.03, closed=False)
        for z in (1.02, 1.10): C.box(on(z, s * (edge(z) + 4), .004) if s > 0 else on(z, s * (edge(z) + 4), .001), (.014, .007, .014), INK if s > 0 else SHADE)
    patch(1.285, 1.345, 58, 76, .007, COAT); C.box(on(1.355, 63, .010), (.008, .008, .05), lin('d9693a')); C.box(on(1.355, 69, .010), (.008, .008, .045), lin('2f6fb0'))
    # name badge on the other side
    b = on(1.30, -62, .012); C.box(b, (.046, .008, .034), lin('f6f3ea')); C.box(b + Vector((0, -.003, .012)), (.047, .007, .011), lin('d9693a'))
    # belt across the back
    C.loft([[on(z, d, .008) for d in range(130, 231, 10)] for z in (1.055, 1.095)], SHADE, vary=.03, closed=False)

    D = Part('COAT_collar', w_hood)
    def col(r, z, dip, gap=38):
        return [(r * math.sin(a), .010 - r * .95 * math.cos(a), z - dip * (.5 + .5 * math.cos(a))) for a in [math.radians(gap + (360 - 2 * gap) * i / 13) for i in range(14)]]
    D.loft([col(.086, 1.468, .0), col(.078, 1.550, .012), col(.084, 1.562, .014), col(.108, 1.515, .035), col(.118, 1.468, .045)], COAT, vary=.04, closed=False)

    # ---------------------------------------------------------------- sleeves with turned-up cuffs
    S = Part('COAT_sleeves', w_arm)
    A = [(.085, .066), (.135, .076), (.175, .076), (.23, .069), (.30, .064), (.37, .061), (.40, .060), (.43, .061), (.50, .058), (.57, .056), (.625, .055)]
    for s in (1, -1):
        S.loft([g['tube_x'](s, x, r, 12, .006 * (1 if i % 2 else -1), i * 1.3, .025) for i, (x, r) in enumerate(A)], COAT, vary=.05)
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
    return (K, U, N, Q, V, M, O2, C, D, S, O)
