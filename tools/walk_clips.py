"""On foot: standing, walking, running and sitting, for the rider and for Lily. Same pose language as rider_clips.py, plus
    fL, fR  (x, y, z)   metres that ankle moves from where it stands
    tL, tR  (pitch,0,0) degrees that foot tips, + is toes down
Clips stay on the spot. WALK, RUN, SPRINT and DASH say how far one loop should carry her, so the game can keep her feet from sliding
(the same numbers are in src/resort/Walker.js).
"""
import math
import rider_clips, lab_clips

WALK = dict(frames=24, metres=1.76, stance=.58)
RUN = dict(frames=16, metres=3.40, stance=.34)
SPRINT = dict(frames=16, metres=5.20, stance=.23)
DASH = dict(frames=16, metres=4.20, stance=.28)      # the first strides of a sprint
FEET = dict(fL=(0, 0, 0), fR=(0, 0, 0), tL=(0, 0, 0), tR=(0, 0, 0))
for k in FEET: rider_clips.LAG[k] = 0

def through(points, u):
    """Smooth curve through (u, value) points that wraps round at 1."""
    p = [(a - 1, v) for a, v in points[-2:]] + points + [(a + 1, v) for a, v in points[:2]]
    for i in range(1, len(p) - 2):
        (t0, a), (t1, b), (t2, c), (t3, d) = p[i - 1:i + 3]
        if t1 <= u <= t2:
            h = t2 - t1; t = (u - t1) / h; m1, m2 = (c - a) * h / (t2 - t0), (d - b) * h / (t3 - t1)
            return b * (2 * t ** 3 - 3 * t * t + 1) + m1 * (t ** 3 - 2 * t * t + t) + c * (3 * t * t - 2 * t ** 3) + m2 * (t ** 3 - t * t)

def foot(u, gait, lift, tilt, reach=0):
    """Ankle position and tip at phase u; it lands at 0 and, while it is down, goes straight back at the speed she moves."""
    u %= 1; s = gait['stance']; far = gait['metres'] * s / 2
    if u < s: y = -far + 2 * far * u / s
    else:
        t = (u - s) / (1 - s); v = min(2 * far / s * (1 - s), 2.6 * far)   # leaves and lands moving back with the ground, without flinging the leg out behind
        y = far * (2 * t ** 3 - 3 * t * t + 1) + v * (t ** 3 - 2 * t * t + t) - far * (3 * t * t - 2 * t ** 3) + v * (t ** 3 - t * t)
    return (0, y + reach, max(0, through(lift, u))), (through(tilt, u), 0, 0)

GAITS = {
    # lift and tilt: the foot. lean: hips, spine, chest pitch. drop, bob, beat: how low the hips ride, how far they rise
    # and fall, and when in the step they are highest. twist: shoulders against hips.
    # The walk is a catwalk: tall, one foot in front of the other, hips swinging, shoulders back and arms loose.
    'walk': dict(g=WALK, lift=[(0, .012), (.08, 0), (.34, 0), (.48, .035), (.58, .10), (.69, .13), (.82, .065), (.93, .030)],
                 tilt=[(0, -24), (.09, 0), (.34, 2), (.48, 22), (.58, 46), (.71, 26), (.84, -8), (.94, -22)],
                 lean=(0, -1, -3), drop=.044, bob=.034, beat=.05, twist=11, reach=-.02),
    'run': dict(g=RUN, lift=[(0, .02), (.07, 0), (.20, .008), (.34, .10), (.47, .29), (.60, .34), (.76, .20), (.90, .07)],
                tilt=[(0, -8), (.07, 0), (.20, 12), (.34, 50), (.48, 64), (.62, 38), (.78, 2), (.90, -10)],
                lean=(12, 9, 3), drop=.095, bob=.036, beat=.12, twist=13, reach=.07),
    'sprint': dict(g=SPRINT, lift=[(0, .02), (.05, 0), (.13, .012), (.23, .10), (.36, .36), (.51, .46), (.68, .37), (.84, .17), (.94, .06)],
                   tilt=[(0, 2), (.05, 6), (.13, 20), (.23, 56), (.36, 78), (.50, 54), (.68, 12), (.84, -10), (.94, -4)],
                   lean=(18, 11, 3), drop=.115, bob=.048, beat=.10, twist=18, reach=.10),
    # Driving off low: folded right over, arms thrown wide, every push a long one.
    'dash': dict(g=DASH, lift=[(0, .02), (.06, 0), (.16, .015), (.28, .10), (.42, .30), (.56, .36), (.72, .26), (.88, .10)],
                 tilt=[(0, 4), (.06, 6), (.16, 22), (.28, 58), (.42, 72), (.58, 44), (.74, 8), (.90, -8)],
                 lean=(27, 16, 5), drop=.20, bob=.040, beat=.12, twist=20, reach=.13),
}

def gait(which, base, arm, lily=False):
    G = GAITS[which]; g = G['g']; n = g['frames']; keys = []; fast = which != 'walk'
    for i in range(n):
        u = i / n; w = 2 * math.pi
        # + when her left leg is in front; the shoulders answer the hips a moment late, and the head later still
        c, c1, c2 = (math.cos(w * (u - lag)) for lag in (0, .035, .07))
        rise = -math.cos(2 * w * (u - G['beat'])); side = math.sin(w * u + .35)      # lowest just after a foot lands
        fL, tL = foot(u, g, G['lift'], G['tilt'], G['reach']); fR, tR = foot(u + .5, g, G['lift'], G['tilt'], G['reach'])
        sway = .015 if fast and lily else .010 if fast else .038; tw = G['twist']; line = .045 if fast else .078
        roll = (4.2 if lily else 2.8) if fast else 10; a, b, d = G['lean'] if not lily else (0, -1, -1) if which == 'walk' else (4, 2, 0)
        p = dict(base)
        p.update(fL=(-line, fL[1], fL[2]), fR=(line, fR[1], fR[2]), tL=tL, tR=tR,        # her steps fall close to one line
                 hip=(sway * side, -.02 if fast else -.006, -G['drop'] + G['bob'] * rise),
                 hips=(a + 1.5 * rise, -tw * .75 * c, roll * side), spine=(b - 1.0 * rise, tw * .5 * c1, -roll * .55 * side),
                 chest=(d - 1.5 * rise, tw * 1.35 * c1, -roll * .75 * side),
                 look=((-4 if lily or not fast else 0) + (3 if which in ('sprint', 'dash') else 0) - 1.6 * math.cos(2 * w * (u - G['beat'] - .06)), 1.5 * c2, 1.6 * math.sin(w * u)),
                 shrug=((.22 if fast else .04) + .10 * -rise, 0, 0))
        if fast and not lily: p.update(curlL=(44, 52, 10), curlR=(44, 52, 10))      # loose fists
        p.update(arm(c1, u))
        keys.append((i, p))
    return (n, True, keys)

def arms(which, wide):
    """Each arm swings against its leg: straightish and loose behind, bending as it comes through in front."""
    ahead = dict(walk=(-.030, -.150, -.440), run=(-.055, -.320, -.120), sprint=(-.050, -.375, -.045), dash=(-.020, -.400, -.120))[which]
    behind = dict(walk=(.030, .190, -.440), run=(.005, .235, -.315), sprint=(.010, .335, -.260), dash=(.025, .400, -.120))[which]
    out = dict(walk=(.25, 1, -.2), run=(.06, 1, -.35), sprint=(.05, 1, -.25), dash=(.08, 1, -.10))[which]      # elbows point back, not out
    def one(k, s):
        t = .5 + .5 * k; t = t * t * (3 - 2 * t) * .35 + t * .65; dip = (.035 if which == 'walk' else .055) * (1 - k * k)     # the hand swings along an arc
        x, y, z = (behind[i] + (ahead[i] - behind[i]) * t for i in range(3))
        return (s * (wide + x), y, z - dip)
    return lambda c, u: dict(L=one(-c, 1), R=one(c, -1), eL=out, eR=(-out[0], out[1], out[2]))

STAND = dict(rider_clips.REST, **FEET, kL=(0, -1, 0), kR=(0, -1, 0), hip=(0, .005, -.012), hips=(0, 0, 0), spine=(1, 0, 0), chest=(0, 0, 0), look=(0, 0, 0),
             L=(.115, -.03, -.475), R=(-.115, -.03, -.475), eL=(.5, 1, -.2), eR=(-.5, 1, -.2))
def P(base, **k): return {**base, **{n: tuple(a + b for a, b in zip(base[n], v)) for n, v in k.items()}}
B = rider_clips.but
# Weight on her left leg with that hip pushed out and that shoulder dropped, knees together, head tipped the other way.
BORED = B(P(STAND, hip=(.050, .004, -.020), hips=(-3, -4, -9), spine=(4, 0, 5), chest=(4, -2, 9), look=(5, -3, -9)), **rider_clips.POISE,
          fL=(-.072, .010, 0), fR=(.088, -.030, 0), tL=(0, 8, 0), tR=(0, -10, 0), kL=(.10, -1, 0), kR=(.55, -1, 0))
OTHER = P(BORED, hip=(.008, 0, -.004), chest=(0, -2, 1), look=(0, -4, -2))      # settled further into it
REST = P(STAND, hip=(.012, 0, -.006), hips=(0, 0, -2), chest=(1, 0, 2))
SIT = B(STAND, hip=(0, .02, 0), hips=(-6, 0, 0), spine=(4, 0, 0), chest=(4, 0, 0), fL=(.01, -.40, .40), fR=(-.01, -.40, .40), tL=(12, 0, 0), tR=(12, 0, 0),
        L=(.05, -.27, -.33), R=(-.05, -.27, -.33), eL=(.8, .6, -.3), eR=(-.8, .6, -.3))
RIDER = {
    # Bored: out on one hip, holding her waist, the other arm dangling. A long sigh, a look about for anything better, then a tapping foot and rolled eyes.
    'Stand': (264, True, [(0, BORED), (22, P(BORED, R=(-.01, .03, .01), chest=(-8, 0, 0), spine=(-3, 0, 0), look=(-7, 3, -1), shrug=(.8, 0, 0), hip=(0, 0, .008))), (34, P(BORED, chest=(-8, 0, 0), spine=(-3, 0, 0), look=(-8, 3, -1), shrug=(.85, 0, 0), hip=(0, 0, .008))),
                          (50, P(BORED, R=(.01, -.05, 0), chest=(5, 0, 0), spine=(3, 0, 0), look=(9, 0, 3), shrug=(-.2, 0, 0), hip=(0, 0, -.014))), (70, P(BORED, look=(2, 0, 0))),
                          (86, P(BORED, R=(-.01, -.03, 0), chest=(0, 6, 0), look=(-3, 15, 2))), (112, P(BORED, chest=(0, 7, 0), look=(-2, 18, 3))), (130, P(BORED, R=(-.01, .03, 0), chest=(0, -5, 0), look=(-3, -13, -3))), (148, P(BORED, chest=(0, -6, 0), look=(-2, -15, -4))),
                          (164, OTHER)] + [(f, P(OTHER, tR=(t, 0, 0), look=(k, 0, 0))) for f, t, k in ((172, 0, 1), (175, -17, 0), (179, 0, 1), (184, 0, 1), (187, -17, 0), (191, 0, 1), (196, 0, 1), (199, -17, 0), (203, 0, 1))] +
                         [(218, P(OTHER, look=(-9, 8, 3), chest=(-3, 0, 0), shrug=(.3, 0, 0))), (232, P(OTHER, look=(-8, -7, -2), chest=(-3, 0, 0), shrug=(.3, 0, 0))), (246, P(OTHER, look=(4, -4, 0), chest=(2, 0, 0)))]),
    # The first second after she stops: just standing and breathing, before she gets bored.
    'Rest': (72, True, [(0, REST), (30, P(REST, chest=(-1.5, 0, 0), shrug=(.14, 0, 0), hip=(.004, 0, .003))), (52, P(REST, chest=(.6, 0, 0), hip=(.002, 0, -.002)))]),
    'Walk': gait('walk', STAND, arms('walk', .125)),
    'Run': gait('run', STAND, arms('run', .085)),
    'Sprint': gait('sprint', STAND, arms('sprint', .085)),
    'Dash': gait('dash', STAND, arms('dash', .090)),
    # Board off her back, thrown down, and a hop onto it. She lands sideways on it; the game turns her as she jumps.
    'Mount': (22, False, [(0, STAND),
        (5, B(P(STAND, hip=(0, .01, -.03), chest=(-3, -16, -4), spine=(-2, -6, 0), look=(4, -14, 0), shrug=(.5, 0, 0)), R=(-.10, .10, .17), eR=(-1, .3, .6))),
        (9, B(P(STAND, hip=(0, -.02, -.10), hips=(12, 0, 0), spine=(12, 6, 0), chest=(10, 14, 3), look=(16, 4, 0)), R=(-.06, -.38, -.26), eR=(-.8, .5, -.3), L=(.20, .10, -.40))),
        (12, B(P(STAND, hip=(0, 0, -.15), hips=(14, 0, 0), spine=(8, 0, 0), chest=(6, 0, 0), look=(12, 0, 0)), L=(.20, .24, -.32), R=(-.20, .24, -.32))),
        (15, B(P(STAND, hip=(0, 0, .16), hips=(-2, 0, 0), chest=(-3, 0, 0), look=(8, 0, 0)), fL=(.08, 0, .24), fR=(-.08, 0, .24), tL=(14, 0, 0), tR=(14, 0, 0), L=(.36, -.10, .02), R=(-.36, -.10, .02))),
        (18, B(P(STAND, hip=(0, .05, -.20), hips=(18, 0, 0), spine=(9, 0, 0), chest=(2, 0, 0), look=(4, 0, 0)), fL=(.12, 0, 0), fR=(-.12, 0, 0), L=(.40, -.14, -.10), R=(-.40, -.14, -.10))),
        (22, B(P(STAND, hip=(0, .02, -.08), hips=(8, 0, 0), spine=(4, 0, 0)), fL=(.12, 0, 0), fR=(-.12, 0, 0), L=(.32, -.14, -.28), R=(-.32, -.14, -.28)))]),
    # The same at a run, all in one leap: off her back foot, board whipped round under her in the air, down on it sideways. The game does the flying.
    'Leap': (14, False, [(0, B(P(STAND, hip=(0, -.02, -.06), hips=(16, -8, 0), spine=(9, 6, 0), chest=(3, 14, 0), shrug=(.3, 0, 0)), fL=(-.045, -.38, .30), fR=(.045, .56, .16), tL=(-6, 0, 0), tR=(58, 0, 0), R=(-.12, .06, .10), eR=(-1, .3, .5), L=(.16, .26, -.22), eL=(.6, 1, 0))),
        (4, B(P(STAND, hip=(0, 0, .02), hips=(12, 0, 0), spine=(8, 8, 0), chest=(6, 14, 0), look=(8, 0, 0), shrug=(.4, 0, 0)), fL=(.06, -.18, .36), fR=(-.06, .20, .34), tL=(4, 0, 0), tR=(26, 0, 0), R=(-.14, -.34, -.24), eR=(-.9, .5, -.2), L=(.36, .10, .06), eL=(.5, 1, 0))),
        (8, B(P(STAND, hip=(0, .03, .02), hips=(14, 0, 0), spine=(8, 0, 0), chest=(2, 0, 0), look=(10, 0, 0), shrug=(.4, 0, 0)), fL=(.12, 0, .24), fR=(-.12, 0, .24), R=(-.42, -.10, .08), L=(.42, -.10, .10), eL=(.3, 1, -.4), eR=(-.3, 1, -.4))),
        (11, B(P(STAND, hip=(0, .05, -.20), hips=(18, 0, 0), spine=(9, 0, 0), chest=(2, 0, 0), look=(4, 0, 0)), fL=(.12, 0, 0), fR=(-.12, 0, 0), L=(.42, -.14, .0), R=(-.42, -.14, .0))),
        (14, B(P(STAND, hip=(0, .03, -.13), hips=(11, 0, 0), spine=(6, 0, 0)), fL=(.12, 0, 0), fR=(-.12, 0, 0), L=(.36, -.14, -.18), R=(-.36, -.14, -.18)))]),
    # On foot. Jump: up off both feet, knees tucked, arms out; down through bent knees. Bound: the same at a run, one long stride. The game does the
    # flying and picks the frame from how fast she is rising: 0 leaving the snow, 5 at the top, 10 about to land, 12 landed.
    'Jump': (18, False, [(0, B(P(STAND, hip=(0, -.01, .04), hips=(5, 0, 0), spine=(-3, 0, 0), chest=(-6, 0, 0), look=(-5, 0, 0), shrug=(.6, 0, 0)), fL=(.005, .07, .05), fR=(-.005, .10, .04), tL=(42, 0, 0), tR=(46, 0, 0), L=(.27, -.30, .10), R=(-.27, -.30, .10), eL=(.6, .8, -.3), eR=(-.6, .8, -.3))),
        (5, B(P(STAND, hip=(0, .02, .02), hips=(14, 0, 0), spine=(7, 0, 0), chest=(2, 0, 0), look=(6, 0, 0), shrug=(.4, 0, 0)), fL=(.025, .02, .27), fR=(-.025, .09, .31), tL=(18, 0, 0), tR=(30, 0, 0), L=(.42, -.10, .05), R=(-.42, -.10, .05), eL=(.3, 1, -.4), eR=(-.3, 1, -.4))),
        (10, B(P(STAND, hip=(0, .01, .02), hips=(7, 0, 0), spine=(3, 0, 0), look=(12, 0, 0), shrug=(.4, 0, 0)), fL=(.025, -.08, .05), fR=(-.025, -.02, .06), tL=(-4, 0, 0), tR=(4, 0, 0), L=(.43, -.06, .12), R=(-.43, -.06, .12), eL=(.3, 1, -.4), eR=(-.3, 1, -.4))),
        (12, B(P(STAND, hip=(0, .07, -.20), hips=(20, 0, 0), spine=(10, 0, 0), chest=(3, 0, 0), look=(2, 0, 0)), fL=(.025, -.02, 0), fR=(-.025, .02, 0), L=(.36, -.22, -.16), R=(-.36, -.22, -.16))),
        (18, B(P(STAND, hip=(0, .01, -.02), hips=(3, 0, 0)), L=(.22, -.06, -.42), R=(-.22, -.06, -.42)))]),
    'Bound': (14, False, [(0, B(P(STAND, hip=(0, -.02, .02), hips=(13, -8, 0), spine=(8, 5, 0), chest=(2, 13, 0), look=(4, 0, 0), shrug=(.3, 0, 0)), fL=(-.040, -.32, .34), fR=(.040, .50, .10), tL=(-4, 0, 0), tR=(58, 0, 0), R=(-.10, -.36, -.06), L=(.12, .30, -.28), eL=(.2, 1, -.2), eR=(-.2, 1, -.2))),
        (5, B(P(STAND, hip=(0, 0, .02), hips=(12, -10, 0), spine=(7, 6, 0), chest=(2, 14, 0), look=(5, 0, 0), shrug=(.4, 0, 0)), fL=(-.035, -.50, .32), fR=(.035, .44, .34), tL=(-10, 0, 0), tR=(66, 0, 0), R=(-.16, -.40, .04), L=(.30, .22, -.18), eL=(.4, 1, -.2), eR=(-.3, 1, -.3))),
        (10, B(P(STAND, hip=(0, 0, 0), hips=(13, -8, 0), spine=(8, 5, 0), chest=(2, 10, 0), look=(7, 0, 0), shrug=(.3, 0, 0)), fL=(-.040, -.40, .06), fR=(.040, .42, .30), tL=(-10, 0, 0), tR=(58, 0, 0), R=(-.18, -.34, -.10), L=(.24, .20, -.26), eL=(.3, 1, -.2), eR=(-.3, 1, -.3))),
        (14, B(P(STAND, hip=(0, 0, -.12), hips=(16, -4, 0), spine=(10, 3, 0), chest=(3, 6, 0)), fL=(-.040, -.12, 0), fR=(.040, .34, .28), tL=(0, 0, 0), tR=(50, 0, 0), R=(-.14, -.26, -.18), L=(.18, .16, -.30), eL=(.2, 1, -.3), eR=(-.2, 1, -.3)))]),
    # Off again: a kick on the tail and the board jumps into her hand and over her shoulder.
    'Stow': (16, False, [(0, B(P(STAND, hip=(0, .02, -.10), hips=(8, 0, 0)), L=(.30, -.12, -.30), R=(-.22, -.26, -.34))),
        (4, B(P(STAND, hip=(0, 0, -.02), chest=(4, 10, 0), look=(10, -6, 0)), R=(-.10, -.38, -.16), eR=(-.9, .4, -.3), L=(.24, .04, -.38))),
        (9, B(P(STAND, chest=(-3, -16, -4), look=(0, -8, 0), shrug=(.6, 0, 0)), R=(-.10, .10, .17), eR=(-1, .3, .6))),
        (16, STAND)]),
    # On the chairlift: hands on her knees, looking about, feet swinging.
    'Sit': (120, True, [(0, SIT), (30, P(SIT, look=(-4, 34, 2), chest=(0, 6, 0), fL=(0, -.03, .012), fR=(0, .03, .008))), (60, P(SIT, look=(6, 8, 0), fL=(0, .02, .006), fR=(0, -.02, .006))),
                        (90, P(SIT, look=(-4, -30, -2), chest=(0, -6, 0), fL=(0, -.02, .010), fR=(0, .02, .010)))]),
}

# On the title screen, seen from behind her right shoulder: hands clasped behind her back and pushed away from it, her weight on her right leg,
# the left foot crossed behind on its toes, looking back over the raised shoulder. A breath and a slow sway;
# then she looks down and rubs her toe back and forth in the snow (frames 112 to 190: TitleShot.js stirs the snow with it).
TITLE = B(P(STAND, hip=(-.035, -.015, -.010), hips=(-5, 0, 7), spine=(-6, -4, -4), chest=(-7, -8, -6)), look=(3, -66, 7), shrug=(.55, 0, 0),
          L=(-.172, .235, -.440), R=(.168, .225, -.462), eL=(.7, .6, .1), eR=(-.7, .6, .1), curlL=(40, 50, 20), curlR=(26, 36, 14),
          fR=(.055, -.02, 0), tR=(0, 0, 0), kR=(.05, -1, 0), fL=(-.150, .150, .075), tL=(48, 0, 0), kL=(-.35, -1, 0))
_glance = dict(look=(27, -10, -4), chest=(6, -2, 0))                       # down at her own foot
def _rub(y, x=0, turn=0, z=0, **k): return P(TITLE, fL=(x, y, z), tL=(3, turn, 0), hip=(-.004, y * .06, 0), **k)
RIDER['Title'] = (288, True, [
    (0, TITLE), (30, P(TITLE, chest=(-3, 0, 0), look=(-2, 2, 0), shrug=(.15, 0, 0))), (60, P(TITLE, hip=(-.006, 0, 0), look=(1, 5, -3))), (90, P(TITLE, chest=(-2, 0, 1), look=(0, 3, -1), shrug=(.10, 0, 0))),
    (112, TITLE), (124, _rub(.11, .01, 8, .004, **_glance)), (136, _rub(-.035, -.01, -10, -.006, **_glance)), (146, _rub(.12, .015, 10, .002, **_glance)), (156, _rub(-.040, -.01, -12, -.006, **_glance)),
    (166, _rub(.105, .02, 12, .002, **_glance)), (178, _rub(-.02, 0, -14, -.004, **_glance)), (190, _rub(.01, .01, 12, -.002, look=(6, 2, 0))), (204, P(TITLE, chest=(-3, 0, 0), look=(-3, 4, 2), shrug=(.12, 0, 0))),
    (232, P(TITLE, look=(1, 5, -3))), (260, P(TITLE, chest=(-2, 0, 1), look=(0, 2, -1), shrug=(.08, 0, 0)))])

# The scene at the end of the first slope (src/movie): in through the finish, a cheer, her board shoved at someone without a look, and then the sky.
FISTS = dict(curlL=(62, 74, 40), curlR=(62, 74, 40))
WIDE = dict(fL=(.12, 0, 0), fR=(-.12, 0, 0))                      # feet where the bindings are
GLIDE = B(P(STAND, hip=(0, .03, -.13), hips=(10, 6, 0), spine=(6, 6, 0), chest=(2, 8, 0), look=(2, 62, 0)), **WIDE, L=(.36, -.16, -.20), R=(-.34, -.06, -.22), eL=(.4, .6, -.8), eR=(-.4, .6, -.8))
DIG = B(P(STAND, hip=(0, .17, -.24), hips=(16, 0, 0), spine=(12, 0, 0), chest=(6, 0, 0), look=(-6, 6, 0), shrug=(.3, 0, 0)), **WIDE, L=(.44, -.20, .06), R=(-.44, -.16, .10), eL=(.4, .5, -.9), eR=(-.4, .5, -.9))
ONBOARD = B(P(STAND, hip=(0, .01, -.03)), **WIDE)
YES = B(P(ONBOARD, hip=(0, -.03, .045), hips=(-5, 0, 0), spine=(-6, 0, 0), chest=(-10, 0, 0), look=(-10, 0, 0), shrug=(.7, 0, 0)), **FISTS, R=(-.17, -.08, .49), eR=(-1, .2, 0), L=(.17, -.08, .49), eL=(1, .2, 0))
DIP = B(P(ONBOARD, hip=(0, .05, -.13), hips=(10, 0, 0), spine=(6, 0, 0), chest=(5, 0, 0), look=(2, 0, 0)), **FISTS, R=(-.20, -.24, .02), eR=(-.7, .4, -1), L=(.20, -.24, .02), eL=(.7, .4, -1))
WAVE = B(P(ONBOARD, hip=(.030, 0, -.004), hips=(-2, 0, -5), chest=(-5, -8, 7), look=(-6, -14, -8), shrug=(.3, 0, 0)), **{k: v for k, v in rider_clips.POISE.items() if k in ('gripL', 'curlL', 'eL')}, R=(-.20, -.12, .44), eR=(-1, .2, -.1), curlR=(4, 6, 0))
HOLDING = dict(R=(-.115, -.03, -.455), eR=(-.6, 1, -.2), curlR=(56, 66, 20))         # her board, upright at her right side
SHOVE = B(P(STAND, hip=(-.035, -.02, -.012), hips=(0, -8, 4), spine=(0, -8, 0), chest=(-4, -16, -5), look=(-7, 62, 7), shrug=(.2, 0, 0)), R=(-.44, -.17, -.06), eR=(-.4, .8, -.7), curlR=(-10, 4, 0), L=(.16, .05, -.45), curlL=(16, 24, 6))
SKY = B(P(STAND, hip=(0, .03, -.02), hips=(-2, 0, 0), spine=(-4, 0, 0), chest=(-8, 0, 0), look=(-44, 0, 0), shrug=(.35, 0, 0)), L=(.20, -.10, -.42), R=(-.20, -.10, -.42), curlL=(6, 10, 0), curlR=(6, 10, 0), fL=(.02, .06, 0), fR=(-.03, -.05, 0))
HANDS = B(P(SKY, hip=(0, .02, -.05), look=(20, 0, 0), shrug=(.9, 0, 0)), L=(.012, .015, .262), R=(-.012, .015, .262), eL=(1, -.35, .10), eR=(-1, -.35, .10), curlL=(24, 30, 6), curlR=(24, 30, 6))
def hold_arm(c, u): return {**arms('walk', .125)(c, u), **HOLDING}
RIDER.update({
    'Arrive': (84, False, [(0, GLIDE), (12, P(GLIDE, hip=(0, 0, -.025), L=(0, 0, .04))), (24, P(GLIDE, hip=(0, 0, .010), R=(0, 0, .05))), (36, P(GLIDE, hip=(0, .02, -.04))), (44, DIG), (52, P(DIG, hip=(0, .015, -.035), L=(0, 0, .05), R=(0, 0, .05))),
                           (62, P(DIG, hip=(0, -.05, .06))), (72, P(ONBOARD, hip=(0, 0, .02), chest=(-3, 0, 0))), (84, ONBOARD)]),
    'Cheer': (88, False, [(0, ONBOARD), (6, DIP), (12, YES), (17, P(YES, hip=(0, 0, .008), chest=(-2, 6, 3), look=(-2, -6, 4))), (23, P(DIP, hip=(0, 0, .03))), (29, P(YES, chest=(0, -8, -3), look=(0, 8, -4))), (34, YES),
                          (40, P(DIP, hip=(0, 0, .05))), (46, P(YES, hip=(0, 0, .01))), (54, YES), (64, WAVE), (69, P(WAVE, R=(-.10, 0, -.03))), (74, P(WAVE, R=(.05, 0, .01))), (79, P(WAVE, R=(-.10, 0, -.03))), (88, WAVE)]),
    'Carry': gait('walk', STAND, hold_arm),
    'Shove': (60, False, [(0, B(STAND, **HOLDING)), (7, B(P(STAND, chest=(0, 6, 2), look=(-3, 20, 2)), R=(-.13, -.06, -.36), eR=(-.6, 1, -.3), curlR=HOLDING['curlR'])), (13, SHOVE), (15, P(SHOVE, R=(-.015, 0, .01), chest=(0, -3, 0))), (24, P(SHOVE, R=(.05, 0, -.01), look=(-2, 4, 2))),
                          (32, B(P(STAND, chest=(-3, 4, 2), look=(-6, 34, 5)), R=(-.20, -.26, -.10), eR=(-.8, .5, -.6), curlR=(30, 40, 8))), (37, B(P(STAND, chest=(-3, 4, 2), look=(-6, 30, 5)), R=(-.30, -.28, -.02), eR=(-.8, .5, -.6), curlR=(-12, 0, 0))),      # and brushes it off
                          (48, STAND), (60, STAND)]),
    'LookUp': (72, False, [(0, STAND), (4, P(STAND, hip=(0, .02, .012), chest=(-7, 0, 0), look=(-4, 0, 0), shrug=(1, 0, 0), L=(.05, -.04, .06), R=(-.05, -.04, .06))), (12, P(STAND, chest=(-1, 0, 0), look=(2, 24, 0), shrug=(.4, 0, 0))), (22, P(STAND, look=(0, -20, 0), shrug=(.3, 0, 0))),
                           (36, SKY), (54, P(SKY, look=(-3, 0, 3), chest=(-1, 0, 0))), (72, P(SKY, look=(-2, 0, 0)))]),
    'Despair': (72, False, [(0, SKY), (4, B(P(STAND, hip=(0, .10, -.17), hips=(16, 0, 0), spine=(12, 0, 0), chest=(8, 0, 0), look=(10, 0, 0), shrug=(1, 0, 0)), L=(-.04, -.34, .16), R=(.04, -.34, .16), eL=(1, .1, -.6), eR=(-1, .1, -.6))),
                            (12, B(P(STAND, hip=(0, .09, -.14), hips=(12, 0, 0), spine=(9, 0, 0), chest=(5, 0, 0), look=(4, 0, 0), shrug=(.8, 0, 0)), L=(-.02, -.33, .10), R=(.02, -.33, .10), eL=(1, .1, -.6), eR=(-1, .1, -.6))),
                            (26, HANDS), (40, P(HANDS, hip=(0, 0, -.012), look=(-2, 5, 4))), (56, P(HANDS, look=(0, -5, -4))), (72, P(HANDS, hip=(0, 0, -.02), look=(3, 0, 0)))]),
})

# Lily carries her clipboard on her left arm; only the right one swings, loosely. Chin up, hips doing the work.
def lily_arm(which):
    right = arms(which, .13); run = which != 'walk'
    def f(c, u):
        a = right(c, u)
        return dict(R=a['R'], eR=a['eR'], L=(.02, -.235 + .008 * c, -.225 + (.012 if run else .006) * abs(c)), eL=(.7, .5, -.9))
    return f
L_REST = dict(lab_clips.REST, **FEET)
LILY = {
    'LabWalk': gait('walk', L_REST, lily_arm('walk'), True),
    'LabRun': gait('run', L_REST, lily_arm('run'), True),
}
# Poked once too often (src/lab/Slap.js): off the stool, over to the camera with her fists balled, and a slap.
UP = -.40                                          # m in front of the stool that she stands up; the game moves her on by the same
BALLED = dict(curlL=(62, 74, 40), curlR=(62, 74, 40), gripL=(0, 0, 0), gripR=(0, 0, 0))
CROSS = B(L_REST, **BALLED, L=(.13, -.03, -.45), R=(-.13, -.03, -.45), eL=(.6, 1, -.2), eR=(-.6, 1, -.2), spine=(3, 0, 0), chest=(2, 0, 0), look=(4, 0, 0), shrug=(.45, 0, 0))
AIM = B(CROSS, curlR=(0, 0, 0))
if lab_clips.SEATED:
    SAT, there = lab_clips.SAT, dict(fL=(0, UP, 0), fR=(0, UP, 0), hip=(0, UP, -.012))
    UPRIGHT = B(CROSS, **there)
    LILY['LabUp'] = (20, False, [(0, SAT), (6, B(SAT, hip=(0, -.05, SAT['hip'][2] + .01), spine=(14, 0, 0), chest=(10, 0, 0), look=(-14, 0, 0), fL=(0, UP, 0), tL=(0, 0, 0), kL=(0, -1, 0), fR=(.01, UP, .09), tR=(0, 0, 0), kR=(0, -1, 0))),
        (12, B(UPRIGHT, hip=(0, UP + .10, -.13), spine=(14, 0, 0), chest=(8, 0, 0), look=(-10, 0, 0))), (17, P(UPRIGHT, hip=(0, 0, .006), chest=(-5, 0, 0), look=(-6, 0, 0), shrug=(.3, 0, 0))), (20, UPRIGHT)])
_n, _loop, _keys = gait('walk', CROSS, arms('walk', .13), True)
LILY['LabStomp'] = (_n, _loop, [(i, P(p, spine=(5, 0, 0), chest=(4, 0, 0), look=(-3, 0, 0), shrug=(.4, 0, 0))) for i, p in _keys])
LILY['LabSlap'] = (52, False, [(0, CROSS), (8, P(CROSS, look=(3, 0, 0))), (15, P(CROSS, chest=(-2, 0, 0), look=(-3, 0, 7))),
    (25, B(P(AIM, chest=(-6, -34, 3), spine=(-3, -10, 0), look=(4, 34, 4), hips=(0, -8, 0)), R=(-.34, .02, .16), eR=(-.5, .8, -.5))),       # right back
    (29, B(P(AIM, chest=(-6, -38, 3), spine=(-3, -12, 0), look=(4, 38, 4), hips=(0, -8, 0)), R=(-.35, .05, .17), eR=(-.5, .8, -.5))),
    (32, B(P(AIM, chest=(0, -12, 0), spine=(1, -4, 0), look=(3, 14, 0)), R=(-.24, -.36, .29), eR=(-.9, .3, -.5))),
    (34, B(P(AIM, chest=(4, 10, 0), spine=(2, 5, 0), look=(2, -8, 0)), R=(.02, -.46, .31), eR=(-1, .1, -.4))),                              # smack
    (36, B(P(AIM, chest=(5, 34, -3), spine=(3, 12, 0), look=(2, -30, -4), hips=(0, 8, 0)), R=(.25, -.33, .20), eR=(-1, -.1, -.6))),
    (42, B(P(AIM, chest=(3, 28, -2), spine=(2, 10, 0), look=(-2, -26, -4), hips=(0, 6, 0)), R=(.20, -.28, .0), eR=(-1, 0, -.6))), (52, CROSS)])
def build(rig, lab): rider_clips.build(rig, LILY if lab else RIDER, True, L_REST if lab else STAND)
