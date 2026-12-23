"""Lily's frame and lab clothes, built with the tools in build_rider_sheet.py: a tight long-sleeved top, denim shorts and long socks, and goggles. Over it goes the coat: lab_coat.py"""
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
    KNIT, BRASS, INK = lin('2d2d35'), lin('b98a3e'), lin('26303a')

    SKIN = g['SKIN']
    # ---------------------------------------------------------------- top: tight, plain black, long sleeves
    T = [(.985, .128, .098, .104), (1.03, .111, .088, .090), (1.08, .093, .078, .078), (1.125, .086, .075, .075), (1.17, .090, .078, .078), (1.215, .102, .086, .086), (1.25, .114, .093, .094),
         (1.28, .125, .099, .098), (1.305, .131, .104, .101), (1.33, .135, .107, .103), (1.355, .138, .107, .104), (1.38, .139, .104, .104)]
    K = Part('TOP', w_torso)
    rows = [ring(0, 0, *t, n=30, jitter=.002) for t in T]
    # over the shoulders to a plain round neckline, a little lower at the front
    def collar(w, f, b, z): return [(x, y, z - .014 * max(0, -y / f)) for x, y, _ in ring(0, 0, 0, w, f, b, n=30)]
    K.loft(rows + [ring(0, 0, 1.405, .140, .099, .101, n=30), ring(0, .002, 1.430, .135, .089, .097, n=30), ring(0, .004, 1.455, .115, .079, .089, n=30), collar(.088, .068, .080, 1.474), collar(.082, .061, .074, 1.472)], KNIT, vary=.06)

    # shoulders and collarbones
    N = Part('SKIN_chest', w_torso)
    N.loft([ring(0, .002 * i, z, w, f, b, n=20) for i, (z, w, f, b) in enumerate(((1.36, .128, .092, .092), (1.40, .132, .089, .092), (1.428, .128, .080, .088), (1.452, .108, .070, .080), (1.474, .078, .056, .068), (1.498, .052, .046, .054), (1.525, .041, .041, .046), (1.552, .038, .039, .043)))], SKIN, vary=.02)
    # tight long sleeves, right up over the shoulders
    J0 = Part('TOP_shoulders', g['sided']('upper_arm'), smooth=True)
    E = Part('TOP_sleeves', w_arm, smooth=True)
    for s in (1, -1):
        J0.loft([[(s * (.158 + .053 * math.cos(p)), .053 * math.sin(p) * math.cos(q), 1.385 + .053 * math.sin(p) * math.sin(q)) for q in [2 * math.pi * k / 14 for k in range(14)]] for p in [math.pi * k / 8 for k in range(1, 8)]], KNIT, caps=(True, True), vary=.0)
        E.loft([g['tube_x'](s, x, r, 14) for x, r in ((.085, .049), (.12, .053), (.16, .054), (.20, .051), (.25, .049), (.33, .048))], KNIT, vary=.0)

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

    # ---------------------------------------------------------------- her coat is cloth: lab_coat.py. Under its sleeves, knit cuffs and her wrists
    S = Part('CUFFS', w_arm)
    for s in (1, -1):
        S.loft([g['tube_x'](s, x, r, 10) for x, r in ((.62, .040), (.668, .038), (.672, .032))], KNIT, vary=.06)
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
    for p in (K, N): fit_torso(p)
    for p in (J0, E, S): fit_arms(p)
    return (K, N, J0, E, Q, V, M, O2, S, O)
