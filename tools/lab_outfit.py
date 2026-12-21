"""Lily's lab clothes, built with the tools in build_rider_sheet.py: a white coat worn open over a turtleneck, and goggles."""
import math
from mathutils import Vector

def build(g):
    Part, ring, lin, mix = g['Part'], g['ring'], g['lin'], g['mix']
    w_torso, w_arm, w_hood, one, smooth, side = g['w_torso'], g['w_arm'], g['w_hood'], g['one'], g['smooth'], g['side']
    COAT, SHADE, KNIT, BRASS, INK = lin('e6e4df'), lin('c9c8c8'), lin('1f5a5f'), lin('b98a3e'), lin('26303a')

    def w_coat(v):  # the skirt follows the hips, and the thighs a little
        if v.z > 1.06: return w_torso(v)
        t = (1 - smooth(.66, 1.0, v.z)) * smooth(.02, .12, abs(v.x)) * .45
        return {'hips': 1 - t, f'thigh.{side(v)}': t}

    # ---------------------------------------------------------------- turtleneck
    K = Part('KNIT', w_torso)
    T = [(1.02, .112, .092, .090), (1.10, .116, .096, .092), (1.17, .116, .098, .094), (1.235, .126, .110, .098), (1.29, .137, .126, .102),
         (1.33, .144, .128, .104), (1.38, .148, .112, .104), (1.42, .140, .096, .098), (1.455, .105, .080, .086), (1.485, .066, .060, .066)]
    K.loft([ring(0, 0, *t, n=16, jitter=.006) for t in T], KNIT, vary=.07)
    N = Part('KNIT_neck', w_hood)
    N.loft([ring(0, .012, z, w, w, n=14) for z, w in ((1.462, .066), (1.49, .058), (1.535, .055), (1.558, .057), (1.560, .049), (1.50, .046))], mix(KNIT, (0, 0, 0), .12), vary=.07)

    # ---------------------------------------------------------------- coat: a sheet with thickness, wrapped round and open in front
    C = Part('COAT', w_coat)
    H = [  # z, half width, front, back, half the opening in degrees
        (.665, .252, .176, .196, 27), (.70, .246, .172, .190, 26), (.80, .232, .160, .176, 24), (.90, .214, .148, .164, 22), (.99, .180, .132, .140, 21),
        (1.07, .150, .124, .122, 21), (1.13, .142, .124, .118, 22), (1.20, .146, .130, .118, 24), (1.27, .158, .148, .122, 27), (1.33, .166, .152, .126, 30),
        (1.38, .170, .136, .126, 32), (1.42, .166, .118, .120, 33), (1.455, .136, .102, .110, 34), (1.482, .098, .090, .098, 36)]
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
        patch(.80, .925, s * 40, s * 78, .010, COAT); patch(.915, .945, s * 38, s * 80, .015, SHADE)                 # hip pockets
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
    D.loft([col(.086, 1.468, .0), col(.080, 1.535, .01), col(.086, 1.545, .012), col(.108, 1.505, .035), col(.118, 1.468, .045)], COAT, vary=.04, closed=False)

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
    return (K, N, C, D, S, O)
